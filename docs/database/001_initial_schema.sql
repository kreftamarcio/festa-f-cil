-- =============================================================================
-- Festa Facil SaaS - Schema Inicial Multi-Tenant, Assinaturas Pro e Anti-Conflito
-- Alvo: Supabase (PostgreSQL 15+)
--
-- IMPORTANTE (Lovable.dev):
-- Este arquivo vive em docs/database/ para respeitar o AGENTS.md da Lovable
-- (nao criar arquivos manualmente em supabase/migrations/).
-- Peca no chat da Lovable para aplicar docs/database/001_initial_schema.sql
-- como migration gerenciada no projeto Supabase conectado.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. ENUMS
-- -----------------------------------------------------------------------------
do $$ begin
  create type public.org_role as enum ('owner', 'admin', 'staff');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.plan_tier as enum ('trial', 'start', 'pro', 'scale');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.subscription_status as enum (
    'trialing', 'active', 'past_due', 'canceled', 'unpaid'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.booking_status as enum (
    'draft', 'quoted', 'confirmed', 'out', 'returned', 'cancelled'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_kind as enum (
    'deposit', 'balance', 'security_deposit', 'damage_fee', 'refund'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_status as enum (
    'pending', 'paid', 'failed', 'refunded'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.inspection_stage as enum ('outbound', 'return');
exception when duplicate_object then null; end $$;

-- -----------------------------------------------------------------------------
-- 2. TRIGGER PADRAO DE updated_at
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 3. PERFIS, ORGANIZACOES E MEMBROS (MULTI-TENANT)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  cnpj_cpf text,
  whatsapp_number text,
  city text,
  state text,
  logo_url text,
  public_catalog_enabled boolean not null default false,
  default_deposit_percent smallint not null default 50
    check (default_deposit_percent between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.org_role not null default 'staff',
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create index if not exists idx_org_members_user on public.organization_members(user_id);

-- Auto-cria profile ao cadastrar usuario no Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 4. PLANOS, ASSINATURAS PRO E WEBHOOKS (SOMENTE SERVER/SERVICE_ROLE ESCREVE)
-- -----------------------------------------------------------------------------
create table if not exists public.plans (
  tier public.plan_tier primary key,
  name text not null,
  monthly_price_cents integer not null check (monthly_price_cents >= 0),
  annual_price_cents integer not null check (annual_price_cents >= 0),
  max_items integer,          -- null = ilimitado
  max_users integer,          -- null = ilimitado
  online_catalog boolean not null default false,
  auto_whatsapp boolean not null default false,
  ai_assistant boolean not null default false
);

insert into public.plans (
  tier, name, monthly_price_cents, annual_price_cents,
  max_items, max_users, online_catalog, auto_whatsapp, ai_assistant
) values
  ('trial', 'Trial 14 dias', 0,      0,       30,   1,    false, false, false),
  ('start', 'Start',         7900,   78000,   null, 1,    false, false, false),
  ('pro',   'Pro',           14900,  142800,  null, 3,    true,  false, false),
  ('scale', 'Scale',         27900,  274800,  null, null, true,  true,  true)
on conflict (tier) do update set
  name = excluded.name,
  monthly_price_cents = excluded.monthly_price_cents,
  annual_price_cents = excluded.annual_price_cents,
  max_items = excluded.max_items,
  max_users = excluded.max_users,
  online_catalog = excluded.online_catalog,
  auto_whatsapp = excluded.auto_whatsapp,
  ai_assistant = excluded.ai_assistant;

create table if not exists public.subscriptions (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  plan_tier public.plan_tier not null default 'trial' references public.plans(tier),
  status public.subscription_status not null default 'trialing',
  provider text not null default 'stripe' check (provider in ('stripe', 'asaas', 'mercado_pago')),
  provider_customer_id text,
  provider_subscription_id text unique,
  trial_ends_at timestamptz not null default (now() + interval '14 days'),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.billing_webhook_events (
  provider text not null,
  event_id text not null,
  event_type text not null,
  payload jsonb not null,
  processed_at timestamptz not null default now(),
  primary key (provider, event_id)
);

-- -----------------------------------------------------------------------------
-- 5. ACERVO, KITS COMPARTILHADOS (BOM) E CLIENTES
-- -----------------------------------------------------------------------------
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  sku text,
  name text not null,
  category text not null default 'decoracao',
  description text,
  image_url text,
  total_qty integer not null default 1 check (total_qty >= 0),
  rental_price_cents integer not null default 0 check (rental_price_cents >= 0),
  replacement_cost_cents integer not null default 0 check (replacement_cost_cents >= 0),
  prep_hours smallint not null default 4 check (prep_hours >= 0),
  cleanup_hours smallint not null default 12 check (cleanup_hours >= 0),
  is_public boolean not null default true,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_items_org on public.items(organization_id) where active = true;

create table if not exists public.kits (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  slug text not null,
  theme text,
  description text,
  cover_image_url text,
  rental_price_cents integer not null default 0 check (rental_price_cents >= 0),
  is_public boolean not null default true,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, slug)
);

create table if not exists public.kit_items (
  kit_id uuid not null references public.kits(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete restrict,
  qty_required integer not null default 1 check (qty_required > 0),
  primary key (kit_id, item_id)
);

create index if not exists idx_kit_items_item on public.kit_items(item_id);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  full_name text not null,
  email text,
  whatsapp text not null,
  document_id text,
  address_json jsonb not null default '{}'::jsonb,
  notes text,
  has_damage_alert boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_customers_org on public.customers(organization_id);

-- -----------------------------------------------------------------------------
-- 6. RESERVAS, ITENS DA RESERVA, CONTRATOS, PAGAMENTOS E CHECKLIST DE AVARIA
-- -----------------------------------------------------------------------------
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete restrict,
  code text not null,
  status public.booking_status not null default 'draft',
  event_date date not null,
  pickup_at timestamptz not null,
  return_at timestamptz not null,
  delivery_address jsonb not null default '{}'::jsonb,
  subtotal_cents integer not null default 0 check (subtotal_cents >= 0),
  discount_cents integer not null default 0 check (discount_cents >= 0),
  delivery_fee_cents integer not null default 0 check (delivery_fee_cents >= 0),
  total_cents integer not null default 0 check (total_cents >= 0),
  deposit_cents integer not null default 0 check (deposit_cents >= 0),
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (return_at > pickup_at),
  unique (organization_id, code)
);

create index if not exists idx_bookings_org_window
  on public.bookings(organization_id, status, pickup_at, return_at);

create table if not exists public.booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  item_id uuid references public.items(id) on delete restrict,
  kit_id uuid references public.kits(id) on delete restrict,
  quantity integer not null default 1 check (quantity > 0),
  unit_price_cents integer not null default 0 check (unit_price_cents >= 0),
  line_total_cents integer not null default 0 check (line_total_cents >= 0),
  created_at timestamptz not null default now(),
  check (((item_id is not null)::int + (kit_id is not null)::int) = 1)
);

create index if not exists idx_booking_items_booking on public.booking_items(booking_id);
create index if not exists idx_booking_items_item on public.booking_items(item_id) where item_id is not null;
create index if not exists idx_booking_items_kit on public.booking_items(kit_id) where kit_id is not null;

create table if not exists public.contracts (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  template_version text not null default 'v1',
  body_snapshot text not null,
  sign_token uuid not null unique default gen_random_uuid(),
  signed_at timestamptz,
  signer_name text,
  signer_document text,
  signer_ip inet,
  signer_user_agent text,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  kind public.payment_kind not null,
  status public.payment_status not null default 'pending',
  amount_cents integer not null check (amount_cents > 0),
  provider text not null default 'manual'
    check (provider in ('manual', 'pix_manual', 'stripe', 'asaas', 'mercado_pago')),
  provider_payment_id text,
  pix_qr_code text,
  payment_url text,
  due_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payments_booking on public.payments(booking_id);

create table if not exists public.inspection_logs (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete restrict,
  stage public.inspection_stage not null,
  qty_expected integer not null check (qty_expected >= 0),
  qty_checked integer not null check (qty_checked >= 0),
  damaged_qty integer not null default 0 check (damaged_qty >= 0),
  missing_qty integer not null default 0 check (missing_qty >= 0),
  notes text,
  photo_urls text[] not null default '{}',
  inspected_by uuid references auth.users(id),
  inspected_at timestamptz not null default now()
);

create index if not exists idx_inspections_booking on public.inspection_logs(booking_id);

-- Triggers de updated_at
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'organizations', 'subscriptions',
    'items', 'kits', 'customers', 'bookings', 'payments'
  ] loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I;', t, t);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();',
      t, t
    );
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- 7. FUNCOES AUXILIARES DE SEGURANCA E ONBOARDING
-- -----------------------------------------------------------------------------
create or replace function public.is_org_member(p_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members om
    where om.organization_id = p_org_id
      and om.user_id = auth.uid()
  );
$$;

create or replace function public.has_org_role(p_org_id uuid, p_roles public.org_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members om
    where om.organization_id = p_org_id
      and om.user_id = auth.uid()
      and om.role = any(p_roles)
  );
$$;

create or replace function public.org_has_feature(p_org_id uuid, p_feature text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.subscriptions s
    join public.plans p on p.tier = s.plan_tier
    where s.organization_id = p_org_id
      and (
        s.status = 'active'
        or (s.status = 'trialing' and s.trial_ends_at > now())
      )
      and case p_feature
        when 'online_catalog' then p.online_catalog
        when 'auto_whatsapp'  then p.auto_whatsapp
        when 'ai_assistant'   then p.ai_assistant
        else false
      end
  );
$$;

-- Onboarding seguro: cria a organizacao, vincula o usuario como owner e inicia trial de 14 dias
create or replace function public.create_organization_with_trial(
  p_name text,
  p_slug text,
  p_whatsapp text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  insert into public.organizations (name, slug, whatsapp_number)
  values (trim(p_name), lower(trim(p_slug)), p_whatsapp)
  returning id into v_org_id;

  insert into public.organization_members (organization_id, user_id, role)
  values (v_org_id, auth.uid(), 'owner');

  insert into public.subscriptions (organization_id, plan_tier, status, trial_ends_at)
  values (v_org_id, 'trial', 'trialing', now() + interval '14 days');

  return v_org_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- 8. MOTOR ANTI-CONFLITO (ESTOQUE POR DATA + EXPLOSAO DE KITS)
-- -----------------------------------------------------------------------------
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
    select id, total_qty, prep_hours, cleanup_hours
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
      and tstzrange(
            b.pickup_at - make_interval(hours => ti.prep_hours),
            b.return_at + make_interval(hours => ti.cleanup_hours),
            '[)'
          )
          &&
          tstzrange(
            p_pickup_at - make_interval(hours => ti.prep_hours),
            p_return_at + make_interval(hours => ti.cleanup_hours),
            '[)'
          )
  ),
  reserved as (
    select coalesce(sum(qty), 0)::integer as used_qty
    from (
      -- Pecas avulsas
      select bi.quantity as qty
      from public.booking_items bi
      join overlapping_bookings ob on ob.id = bi.booking_id
      where bi.item_id = p_item_id

      union all

      -- Pecas explodidas via kits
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

-- Confirmacao atomica com ROW LOCK (FOR UPDATE) para impedir double-booking simultaneo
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
begin
  select * into v_booking
  from public.bookings
  where id = p_booking_id
  for update;

  if not found then
    raise exception 'Booking % not found', p_booking_id;
  end if;

  if not public.is_org_member(v_booking.organization_id) then
    raise exception 'Access denied for organization %', v_booking.organization_id;
  end if;

  if v_booking.status not in ('draft', 'quoted') then
    raise exception 'Booking % cannot be confirmed from status %', p_booking_id, v_booking.status;
  end if;

  -- Trava todas as pecas envolvidas em ordem deterministica (evita deadlocks)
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

  -- Valida estoque real de cada peca explodida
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
    v_available := public.get_available_qty(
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
  set status = 'confirmed'
  where id = p_booking_id;

  return true;
end;
$$;

-- Catalogo publico com disponibilidade ao vivo (trava paywall Pro/Scale no banco)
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
    public.get_available_qty(v_org_id, i.id, p_pickup_at, p_return_at, null) as available_qty
  from public.items i
  where i.organization_id = v_org_id
    and i.active = true
    and i.is_public = true
  order by i.category, i.name;
end;
$$;

-- -----------------------------------------------------------------------------
-- 9. ROW LEVEL SECURITY (RLS) EM 100% DAS TABELAS
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.billing_webhook_events enable row level security;
alter table public.items enable row level security;
alter table public.kits enable row level security;
alter table public.kit_items enable row level security;
alter table public.customers enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_items enable row level security;
alter table public.contracts enable row level security;
alter table public.payments enable row level security;
alter table public.inspection_logs enable row level security;

-- profiles
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- plans (tabela publica de precos somente leitura)
create policy "plans_select_all" on public.plans
  for select using (true);

-- organizations
create policy "orgs_select_member" on public.organizations
  for select using (public.is_org_member(id));
create policy "orgs_update_admin" on public.organizations
  for update using (public.has_org_role(id, array['owner', 'admin']::public.org_role[]))
  with check (public.has_org_role(id, array['owner', 'admin']::public.org_role[]));

-- organization_members
create policy "org_members_select_same_org" on public.organization_members
  for select using (public.is_org_member(organization_id));
create policy "org_members_manage_owner_admin" on public.organization_members
  for all using (public.has_org_role(organization_id, array['owner', 'admin']::public.org_role[]))
  with check (public.has_org_role(organization_id, array['owner', 'admin']::public.org_role[]));

-- subscriptions (leitura para membros; escrita APENAS via service_role/webhook)
create policy "subscriptions_select_member" on public.subscriptions
  for select using (public.is_org_member(organization_id));

-- billing_webhook_events: sem policies = 100% restrita a service_role

-- items
create policy "items_all_member" on public.items
  for all using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- kits
create policy "kits_all_member" on public.kits
  for all using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- kit_items (valida tenant via kit pai)
create policy "kit_items_all_member" on public.kit_items
  for all using (
    exists (
      select 1 from public.kits k
      where k.id = kit_id and public.is_org_member(k.organization_id)
    )
  )
  with check (
    exists (
      select 1 from public.kits k
      where k.id = kit_id and public.is_org_member(k.organization_id)
    )
  );

-- customers
create policy "customers_all_member" on public.customers
  for all using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- bookings
create policy "bookings_all_member" on public.bookings
  for all using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- booking_items
create policy "booking_items_all_member" on public.booking_items
  for all using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- contracts
create policy "contracts_all_member" on public.contracts
  for all using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- payments
create policy "payments_all_member" on public.payments
  for all using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- inspection_logs
create policy "inspection_logs_all_member" on public.inspection_logs
  for all using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));
