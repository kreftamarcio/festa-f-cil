-- =============================================================================
-- Festa Facil SaaS - Performance GiST, Busca Trigram, Outbox Transacional e Rollups
-- Alvo: Supabase (PostgreSQL 15+)
-- Pre-requisitos:
--   1) docs/database/001_initial_schema.sql
--   2) docs/database/002_saas_enterprise_schema.sql
--
-- IMPORTANTE (Lovable.dev):
-- Este arquivo vive em docs/database/ para respeitar o AGENTS.md da Lovable
-- (nao criar arquivos manualmente em supabase/migrations/).
-- Aplique via Supabase CLI ou SQL Editor na sequencia 001 -> 002 -> 003.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. EXTENSOES DE PERFORMANCE E BUSCA (IDEMPOTENTES)
-- -----------------------------------------------------------------------------
create extension if not exists btree_gist;
create extension if not exists pg_trgm;
create extension if not exists unaccent;

-- -----------------------------------------------------------------------------
-- 2. INDICES GIST DE JANELA TEMPORAL (DISPONIBILIDADE SUB-15MS)
-- -----------------------------------------------------------------------------
alter table public.bookings
  add column if not exists booking_window tstzrange
  generated always as (tstzrange(pickup_at, return_at, '[)')) stored;

alter table public.reservation_holds
  add column if not exists hold_window tstzrange
  generated always as (tstzrange(pickup_at, return_at, '[)')) stored;

create index if not exists idx_bookings_org_window_gist
  on public.bookings using gist (organization_id, booking_window)
  where status in ('confirmed', 'out');

create index if not exists idx_reservation_holds_org_item_window_gist
  on public.reservation_holds using gist (organization_id, item_id, hold_window)
  where released_at is null;

-- -----------------------------------------------------------------------------
-- 3. INDICES GIN TRIGRAM PARA BUSCA GLOBAL INSTANTANEA (CLIENTES E ACERVO)
-- -----------------------------------------------------------------------------
create index if not exists idx_customers_full_name_trgm
  on public.customers using gin (lower(full_name) gin_trgm_ops);

create index if not exists idx_customers_whatsapp_trgm
  on public.customers using gin (whatsapp gin_trgm_ops);

create index if not exists idx_items_name_trgm
  on public.items using gin (lower(name) gin_trgm_ops)
  where active = true;

create index if not exists idx_items_sku_theme_trgm
  on public.items using gin (lower(coalesce(sku, '') || ' ' || coalesce(theme, '')) gin_trgm_ops)
  where active = true;

create index if not exists idx_kits_name_theme_trgm
  on public.kits using gin (lower(name || ' ' || coalesce(theme, '')) gin_trgm_ops)
  where active = true;

create index if not exists idx_bookings_org_event_date
  on public.bookings (organization_id, event_date desc, status);

create index if not exists idx_payments_org_status_paid_at
  on public.payments (organization_id, status, paid_at desc);

create index if not exists idx_payables_org_status_due
  on public.payables (organization_id, status, due_date);

-- -----------------------------------------------------------------------------
-- 4. OUTBOX TRANSACIONAL (WHATSAPP, PDF, WEBHOOKS E NOTIFICACOES SEM PERDA)
-- -----------------------------------------------------------------------------
create table if not exists public.domain_outbox_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  aggregate_type text not null,
  aggregate_id uuid not null,
  event_type text not null,
  idempotency_key text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'delivered', 'dead_letter')),
  attempts smallint not null default 0 check (attempts >= 0),
  max_attempts smallint not null default 5 check (max_attempts > 0),
  next_retry_at timestamptz not null default now(),
  locked_at timestamptz,
  processed_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, idempotency_key)
);

create index if not exists idx_outbox_pending_schedule
  on public.domain_outbox_events (next_retry_at, created_at)
  where status in ('pending', 'processing');

create index if not exists idx_outbox_org_created
  on public.domain_outbox_events (organization_id, created_at desc);

drop trigger if exists trg_domain_outbox_events_updated_at on public.domain_outbox_events;
create trigger trg_domain_outbox_events_updated_at
  before update on public.domain_outbox_events
  for each row execute function public.set_updated_at();

create or replace function public.enqueue_outbox_event(
  p_org_id uuid,
  p_aggregate_type text,
  p_aggregate_id uuid,
  p_event_type text,
  p_idempotency_key text,
  p_payload jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event_id uuid;
begin
  insert into public.domain_outbox_events (
    organization_id,
    aggregate_type,
    aggregate_id,
    event_type,
    idempotency_key,
    payload
  )
  values (
    p_org_id,
    trim(p_aggregate_type),
    p_aggregate_id,
    trim(p_event_type),
    trim(p_idempotency_key),
    coalesce(p_payload, '{}'::jsonb)
  )
  on conflict (organization_id, idempotency_key) do nothing
  returning id into v_event_id;

  if v_event_id is null then
    select id into v_event_id
    from public.domain_outbox_events
    where organization_id = p_org_id
      and idempotency_key = trim(p_idempotency_key);
  end if;

  return v_event_id;
end;
$$;

create or replace function public.claim_outbox_events(
  p_batch_size integer default 25,
  p_stale_lock_minutes integer default 10
)
returns setof public.domain_outbox_events
language plpgsql
security definer
set search_path = public
as $$
declare
  v_limit integer := greatest(1, least(coalesce(p_batch_size, 25), 200));
begin
  return query
  with candidates as (
    select e.id
    from public.domain_outbox_events e
    where (
        e.status = 'pending'
        and e.next_retry_at <= now()
      )
      or (
        e.status = 'processing'
        and e.locked_at is not null
        and e.locked_at < now() - make_interval(mins => greatest(1, p_stale_lock_minutes))
      )
    order by e.next_retry_at asc, e.created_at asc
    limit v_limit
    for update skip locked
  )
  update public.domain_outbox_events target
  set
    status = 'processing',
    attempts = target.attempts + 1,
    locked_at = now()
  from candidates c
  where target.id = c.id
  returning target.*;
end;
$$;

create or replace function public.complete_outbox_event(
  p_event_id uuid,
  p_success boolean,
  p_error text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_success then
    update public.domain_outbox_events
    set
      status = 'delivered',
      processed_at = now(),
      locked_at = null,
      last_error = null
    where id = p_event_id;
  else
    update public.domain_outbox_events
    set
      status = case when attempts >= max_attempts then 'dead_letter' else 'pending' end,
      locked_at = null,
      last_error = left(coalesce(p_error, 'Unknown worker failure'), 2000),
      next_retry_at = now() + make_interval(mins => least(60, power(2, least(attempts, 6))::integer))
    where id = p_event_id;
  end if;
end;
$$;

-- -----------------------------------------------------------------------------
-- 5. MOTOR DE DISPONIBILIDADE ACELERADO POR GIST + CONFIRM_BOOKING_ATOMIC V3
-- -----------------------------------------------------------------------------
-- Equivalencia algebrica GiST:
-- [b.pickup_at - P, b.return_at + C) && [q_pickup - P, q_return + C)
-- <=> b.booking_window && [q_pickup - (P + C), q_return + (P + C))
create or replace function public.get_available_qty(
  p_org_id uuid,
  p_item_id uuid,
  p_pickup_at timestamptz,
  p_return_at timestamptz,
  p_exclude_booking_id uuid default null
)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  with target_item as (
    select
      id,
      total_qty,
      (prep_hours + cleanup_hours)::integer as buffer_hours
    from public.items
    where id = p_item_id
      and organization_id = p_org_id
      and active = true
  ),
  overlapping_bookings as (
    select b.id
    from public.bookings b
    cross join target_item ti
    where b.organization_id = p_org_id
      and b.status in ('confirmed', 'out')
      and (p_exclude_booking_id is null or b.id <> p_exclude_booking_id)
      and b.booking_window && tstzrange(
            p_pickup_at - make_interval(hours => ti.buffer_hours),
            p_return_at + make_interval(hours => ti.buffer_hours),
            '[)'
          )
  ),
  reserved as (
    select coalesce(sum(qty), 0)::integer as used_qty
    from (
      select bi.quantity as qty
      from public.booking_items bi
      join overlapping_bookings ob on ob.id = bi.booking_id
      where bi.item_id = p_item_id

      union all

      select (bi.quantity * ki.qty_required) as qty
      from public.booking_items bi
      join overlapping_bookings ob on ob.id = bi.booking_id
      join public.kit_items ki on ki.kit_id = bi.kit_id
      where ki.item_id = p_item_id
    ) exploded
  )
  select greatest(0, ti.total_qty - r.used_qty)
  from target_item ti
  cross join reserved r;
$$;

create or replace function public.get_available_qty_v2(
  p_org_id uuid,
  p_item_id uuid,
  p_pickup_at timestamptz,
  p_return_at timestamptz,
  p_exclude_booking_id uuid default null
)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  with base as (
    select
      i.id,
      i.item_kind,
      i.total_qty,
      greatest(0, i.total_qty - i.maintenance_qty - i.damaged_qty - i.lost_qty) as usable_qty,
      (i.prep_hours + i.cleanup_hours)::integer as buffer_hours
    from public.items i
    where i.id = p_item_id
      and i.organization_id = p_org_id
      and i.active = true
  ),
  consumed_returned as (
    select coalesce(sum(qty), 0)::integer as consumed_qty
    from (
      select bi.quantity as qty
      from public.booking_items bi
      join public.bookings bk on bk.id = bi.booking_id
      cross join base b
      where b.item_kind = 'consumable'
        and bk.organization_id = p_org_id
        and bk.status = 'returned'
        and (p_exclude_booking_id is null or bk.id <> p_exclude_booking_id)
        and bi.item_id = p_item_id

      union all

      select (bi.quantity * ki.qty_required) as qty
      from public.booking_items bi
      join public.bookings bk on bk.id = bi.booking_id
      join public.kit_items ki on ki.kit_id = bi.kit_id
      cross join base b
      where b.item_kind = 'consumable'
        and bk.organization_id = p_org_id
        and bk.status = 'returned'
        and (p_exclude_booking_id is null or bk.id <> p_exclude_booking_id)
        and ki.item_id = p_item_id
    ) c
  ),
  confirmed_used as (
    select coalesce(
      public.get_available_qty(p_org_id, p_item_id, p_pickup_at, p_return_at, p_exclude_booking_id),
      0
    ) as base_avail
  ),
  active_holds as (
    select coalesce(sum(h.quantity), 0)::integer as hold_qty
    from public.reservation_holds h
    cross join base b
    where h.organization_id = p_org_id
      and h.item_id = p_item_id
      and h.released_at is null
      and h.expires_at > now()
      and (p_exclude_booking_id is null or h.booking_id is distinct from p_exclude_booking_id)
      and h.hold_window && tstzrange(
            p_pickup_at - make_interval(hours => b.buffer_hours),
            p_return_at + make_interval(hours => b.buffer_hours),
            '[)'
          )
  )
  select greatest(0, b.usable_qty - (b.total_qty - cu.base_avail) - cr.consumed_qty - ah.hold_qty)
  from base b
  cross join confirmed_used cu
  cross join consumed_returned cr
  cross join active_holds ah;
$$;

create or replace function public.confirm_booking_atomic(p_booking_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_booking public.bookings%rowtype;
  v_req record;
  v_available integer;
  v_is_privileged_role boolean := current_user in ('postgres', 'service_role', 'supabase_admin');
begin
  perform set_config('lock_timeout', '3000ms', true);
  perform set_config('statement_timeout', '8000ms', true);

  select * into v_booking
  from public.bookings
  where id = p_booking_id
  for update;

  if not found then
    raise exception 'Booking % not found', p_booking_id;
  end if;

  if not v_is_privileged_role and (auth.uid() is null or not public.is_org_member(v_booking.organization_id)) then
    raise exception 'Access denied for organization %', v_booking.organization_id;
  end if;

  if v_booking.status not in ('draft', 'quoted') then
    raise exception 'Booking % cannot be confirmed from status %', p_booking_id, v_booking.status;
  end if;

  perform i.id
  from public.items i
  where i.id in (
    select bi.item_id from public.booking_items bi
    where bi.booking_id = p_booking_id and bi.item_id is not null
    union
    select ki.item_id from public.booking_items bi
    join public.kit_items ki on ki.kit_id = bi.kit_id
    where bi.booking_id = p_booking_id
  )
  order by i.id
  for update;

  for v_req in
    with required_items as (
      select bi.item_id, sum(bi.quantity)::integer as qty_needed
      from public.booking_items bi
      where bi.booking_id = p_booking_id and bi.item_id is not null
      group by bi.item_id

      union all

      select ki.item_id, sum(bi.quantity * ki.qty_required)::integer as qty_needed
      from public.booking_items bi
      join public.kit_items ki on ki.kit_id = bi.kit_id
      where bi.booking_id = p_booking_id
      group by ki.item_id
    )
    select ri.item_id, i.name, sum(ri.qty_needed)::integer as total_needed
    from required_items ri
    join public.items i on i.id = ri.item_id
    group by ri.item_id, i.name
  loop
    v_available := public.get_available_qty_v2(
      v_booking.organization_id,
      v_req.item_id,
      v_booking.pickup_at,
      v_booking.return_at,
      p_booking_id
    );

    if v_available < v_req.total_needed then
      raise exception 'Estoque insuficiente para "%" na janela selecionada (disponivel: %, necessario: %)',
        v_req.name, v_available, v_req.total_needed;
    end if;
  end loop;

  update public.bookings
  set
    status = 'confirmed',
    commercial_status = 'approved',
    operational_status = 'pending_picking'
  where id = p_booking_id;

  update public.reservation_holds
  set released_at = now()
  where booking_id = p_booking_id
    and released_at is null;

  perform public.enqueue_outbox_event(
    v_booking.organization_id,
    'booking',
    p_booking_id,
    'booking.confirmed',
    'booking.confirmed:' || p_booking_id::text,
    jsonb_build_object(
      'booking_id', p_booking_id,
      'code', v_booking.code,
      'customer_id', v_booking.customer_id,
      'event_date', v_booking.event_date,
      'pickup_at', v_booking.pickup_at,
      'return_at', v_booking.return_at,
      'total_cents', v_booking.total_cents
    )
  );

  return true;
end;
$$;

create or replace function public.get_public_catalog(
  p_org_slug text,
  p_pickup_at timestamptz,
  p_return_at timestamptz
)
returns table (
  item_id uuid,
  name text,
  category text,
  description text,
  image_url text,
  rental_price_cents integer,
  available_qty integer
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
begin
  select o.id into v_org_id
  from public.organizations o
  where o.slug = lower(trim(p_org_slug))
    and o.public_catalog_enabled = true;

  if v_org_id is null or not public.org_has_feature(v_org_id, 'online_catalog') then
    return;
  end if;

  return query
  select
    i.id,
    i.name,
    i.category,
    i.description,
    i.image_url,
    i.rental_price_cents,
    public.get_available_qty_v2(v_org_id, i.id, p_pickup_at, p_return_at, null) as available_qty
  from public.items i
  where i.organization_id = v_org_id
    and i.active = true
    and i.is_public = true
  order by i.category, i.name;
end;
$$;

-- -----------------------------------------------------------------------------
-- 6. ROLLUPS FINANCEIROS E ROI DE ACERVO (DASHBOARD SUB-20MS SEM SUM() PESADO)
-- -----------------------------------------------------------------------------
create table if not exists public.org_monthly_financial_rollup (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  month_start date not null,
  bookings_count integer not null default 0 check (bookings_count >= 0),
  contracted_cents bigint not null default 0 check (contracted_cents >= 0),
  received_cents bigint not null default 0 check (received_cents >= 0),
  pending_cents bigint not null default 0 check (pending_cents >= 0),
  security_deposits_held_cents bigint not null default 0 check (security_deposits_held_cents >= 0),
  refunded_cents bigint not null default 0 check (refunded_cents >= 0),
  payables_paid_cents bigint not null default 0 check (payables_paid_cents >= 0),
  net_cash_cents bigint not null default 0,
  updated_at timestamptz not null default now(),
  primary key (organization_id, month_start)
);

create index if not exists idx_fin_rollup_org_month
  on public.org_monthly_financial_rollup (organization_id, month_start desc);

create table if not exists public.item_roi_rollup (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  rentals_count integer not null default 0 check (rentals_count >= 0),
  total_units_rented integer not null default 0 check (total_units_rented >= 0),
  gross_revenue_cents bigint not null default 0 check (gross_revenue_cents >= 0),
  acquisition_cost_cents bigint not null default 0 check (acquisition_cost_cents >= 0),
  maintenance_cost_cents bigint not null default 0 check (maintenance_cost_cents >= 0),
  roi_basis_points integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (organization_id, item_id)
);

create index if not exists idx_item_roi_org_revenue
  on public.item_roi_rollup (organization_id, gross_revenue_cents desc);

create or replace function public.refresh_org_monthly_financial_rollup(
  p_org_id uuid,
  p_month_start date default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_month date := case when p_month_start is null then null else date_trunc('month', p_month_start)::date end;
  v_is_privileged_role boolean := current_user in ('postgres', 'service_role', 'supabase_admin');
begin
  if not v_is_privileged_role and (
    auth.uid() is null or not public.has_module_permission(p_org_id, 'financial', 'view')
  ) then
    raise exception 'Permissao financeira obrigatoria para atualizar rollup da organizacao %', p_org_id;
  end if;

  delete from public.org_monthly_financial_rollup
  where organization_id = p_org_id
    and (v_month is null or month_start = v_month);

  with booking_months as (
    select
      date_trunc('month', b.event_date)::date as month_start,
      count(*)::integer as bookings_count,
      coalesce(sum(b.total_cents), 0)::bigint as contracted_cents
    from public.bookings b
    where b.organization_id = p_org_id
      and b.status in ('confirmed', 'out', 'returned')
      and (v_month is null or date_trunc('month', b.event_date)::date = v_month)
    group by 1
  ),
  payment_months as (
    select
      date_trunc('month', b.event_date)::date as month_start,
      coalesce(sum(
        case
          when p.status = 'paid' and p.kind in ('deposit', 'balance', 'damage_fee')
            then p.amount_cents
          else 0
        end
      ), 0)::bigint as raw_received_cents,
      coalesce(sum(
        case
          when p.kind = 'security_deposit' and p.status = 'paid'
            then p.amount_cents
          else 0
        end
      ), 0)::bigint as security_deposits_held_cents,
      coalesce(sum(
        case
          when p.kind = 'refund' and p.status in ('paid', 'refunded')
            then p.amount_cents
          else 0
        end
      ), 0)::bigint as explicit_refund_cents,
      coalesce(sum(
        case
          when p.status = 'refunded' and p.kind in ('deposit', 'balance', 'damage_fee')
            then p.amount_cents
          else 0
        end
      ), 0)::bigint as in_place_refund_cents
    from public.payments p
    join public.bookings b on b.id = p.booking_id
    where p.organization_id = p_org_id
      and b.status in ('confirmed', 'out', 'returned')
      and (v_month is null or date_trunc('month', b.event_date)::date = v_month)
    group by 1
  ),
  payable_months as (
    select
      date_trunc('month', py.due_date)::date as month_start,
      coalesce(sum(py.amount_cents), 0)::bigint as payables_paid_cents
    from public.payables py
    where py.organization_id = p_org_id
      and py.status = 'paid'
      and (v_month is null or date_trunc('month', py.due_date)::date = v_month)
    group by 1
  ),
  all_months as (
    select month_start from booking_months
    union
    select month_start from payment_months
    union
    select month_start from payable_months
  )
  insert into public.org_monthly_financial_rollup (
    organization_id,
    month_start,
    bookings_count,
    contracted_cents,
    received_cents,
    pending_cents,
    security_deposits_held_cents,
    refunded_cents,
    payables_paid_cents,
    net_cash_cents,
    updated_at
  )
  select
    p_org_id,
    am.month_start,
    coalesce(bm.bookings_count, 0),
    coalesce(bm.contracted_cents, 0),
    greatest(0, coalesce(pm.raw_received_cents, 0) - coalesce(pm.explicit_refund_cents, 0)),
    greatest(
      0,
      coalesce(bm.contracted_cents, 0)
        - greatest(0, coalesce(pm.raw_received_cents, 0) - coalesce(pm.explicit_refund_cents, 0))
    ),
    coalesce(pm.security_deposits_held_cents, 0),
    coalesce(pm.explicit_refund_cents, 0) + coalesce(pm.in_place_refund_cents, 0),
    coalesce(pym.payables_paid_cents, 0),
    greatest(0, coalesce(pm.raw_received_cents, 0) - coalesce(pm.explicit_refund_cents, 0))
      - coalesce(pym.payables_paid_cents, 0),
    now()
  from all_months am
  left join booking_months bm on bm.month_start = am.month_start
  left join payment_months pm on pm.month_start = am.month_start
  left join payable_months pym on pym.month_start = am.month_start;
end;
$$;

create or replace function public.refresh_item_roi_rollup(p_org_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_is_privileged_role boolean := current_user in ('postgres', 'service_role', 'supabase_admin');
begin
  if not v_is_privileged_role and (
    auth.uid() is null or not public.has_module_permission(p_org_id, 'financial', 'view')
  ) then
    raise exception 'Permissao financeira obrigatoria para atualizar ROI da organizacao %', p_org_id;
  end if;

  delete from public.item_roi_rollup
  where organization_id = p_org_id;

  with item_rentals as (
    select
      bi.item_id,
      count(distinct bi.booking_id)::integer as rentals_count,
      coalesce(sum(bi.quantity), 0)::integer as total_units_rented,
      coalesce(sum(bi.line_total_cents), 0)::bigint as gross_revenue_cents
    from public.booking_items bi
    join public.bookings b on b.id = bi.booking_id
    where bi.organization_id = p_org_id
      and bi.item_id is not null
      and b.status in ('confirmed', 'out', 'returned')
    group by bi.item_id
  ),
  item_maintenance as (
    select
      mo.item_id,
      coalesce(sum(mo.cost_cents), 0)::bigint as maintenance_cost_cents
    from public.maintenance_orders mo
    where mo.organization_id = p_org_id
    group by mo.item_id
  )
  insert into public.item_roi_rollup (
    organization_id,
    item_id,
    rentals_count,
    total_units_rented,
    gross_revenue_cents,
    acquisition_cost_cents,
    maintenance_cost_cents,
    roi_basis_points,
    updated_at
  )
  select
    p_org_id,
    i.id,
    coalesce(ir.rentals_count, 0),
    coalesce(ir.total_units_rented, 0),
    coalesce(ir.gross_revenue_cents, 0),
    (i.acquisition_cost_cents::bigint * greatest(1, i.total_qty)),
    coalesce(im.maintenance_cost_cents, 0),
    case
      when (
        i.acquisition_cost_cents::bigint * greatest(1, i.total_qty)
        + coalesce(im.maintenance_cost_cents, 0)
      ) > 0
      then (
        (
          (coalesce(ir.gross_revenue_cents, 0) - coalesce(im.maintenance_cost_cents, 0)) * 10000
        ) / (
          i.acquisition_cost_cents::bigint * greatest(1, i.total_qty)
          + coalesce(im.maintenance_cost_cents, 0)
        )
      )::integer
      else 0
    end,
    now()
  from public.items i
  left join item_rentals ir on ir.item_id = i.id
  left join item_maintenance im on im.item_id = i.id
  where i.organization_id = p_org_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY (RLS) E TRAVAS DE PRIVILEGIO (ZERO BYPASS ANONIMO)
-- -----------------------------------------------------------------------------
alter table public.domain_outbox_events enable row level security;
alter table public.org_monthly_financial_rollup enable row level security;
alter table public.item_roi_rollup enable row level security;

drop policy if exists "outbox_select_admin" on public.domain_outbox_events;
create policy "outbox_select_admin" on public.domain_outbox_events
  for select using (
    public.has_org_role(organization_id, array['owner', 'admin']::public.org_role[])
  );

drop policy if exists "fin_rollup_select_financial" on public.org_monthly_financial_rollup;
create policy "fin_rollup_select_financial" on public.org_monthly_financial_rollup
  for select using (
    public.has_module_permission(organization_id, 'financial', 'view')
  );

drop policy if exists "item_roi_select_financial" on public.item_roi_rollup;
create policy "item_roi_select_financial" on public.item_roi_rollup
  for select using (
    public.has_module_permission(organization_id, 'financial', 'view')
  );

revoke all on function public.enqueue_outbox_event(uuid, text, uuid, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.claim_outbox_events(integer, integer) from public, anon, authenticated;
revoke all on function public.complete_outbox_event(uuid, boolean, text) from public, anon, authenticated;
revoke all on function public.confirm_booking_atomic(uuid) from public, anon;
revoke all on function public.refresh_org_monthly_financial_rollup(uuid, date) from public, anon;
revoke all on function public.refresh_item_roi_rollup(uuid) from public, anon;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    grant execute on function public.confirm_booking_atomic(uuid) to authenticated;
    grant execute on function public.refresh_org_monthly_financial_rollup(uuid, date) to authenticated;
    grant execute on function public.refresh_item_roi_rollup(uuid) to authenticated;
  end if;

  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.enqueue_outbox_event(uuid, text, uuid, text, text, jsonb) to service_role;
    grant execute on function public.claim_outbox_events(integer, integer) to service_role;
    grant execute on function public.complete_outbox_event(uuid, boolean, text) to service_role;
    grant execute on function public.confirm_booking_atomic(uuid) to service_role;
    grant execute on function public.refresh_org_monthly_financial_rollup(uuid, date) to service_role;
    grant execute on function public.refresh_item_roi_rollup(uuid) to service_role;
  end if;
end $$;
