-- =============================================================================
-- Suite de Testes de Regressao SQL (001 + 002 + 003)
-- Executa dentro de transacao reversivel (BEGIN ... ROLLBACK): nao altera dados reais.
-- Como rodar no Supabase SQL Editor ou psql:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f docs/database/tests/003_regression.sql
-- =============================================================================

begin;

do $$
declare
  v_org_a uuid;
  v_org_b uuid;
  v_customer_a uuid;
  v_structure_id uuid;
  v_balloon_id uuid;
  v_kit_safari_id uuid;
  v_kit_jardim_id uuid;
  v_booking_1 uuid;
  v_booking_2 uuid;
  v_booking_balloon uuid;
  v_hold_id uuid;
  v_avail integer;
  v_outbox_count integer;
  v_outbox_id_1 uuid;
  v_outbox_id_2 uuid;
  v_rollup public.org_monthly_financial_rollup%rowtype;
  v_roi public.item_roi_rollup%rowtype;
  v_missing_rls text[];
  v_missing_indexes text[];
  v_error_caught boolean;
begin
  -- TESTE 1: RLS obrigatoria em 100% das novas tabelas da 003
  select array_agg(t.relname)
  into v_missing_rls
  from pg_class t
  join pg_namespace n on n.oid = t.relnamespace
  where n.nspname = 'public'
    and t.relname in (
      'domain_outbox_events',
      'org_monthly_financial_rollup',
      'item_roi_rollup'
    )
    and not t.relrowsecurity;

  if v_missing_rls is not null then
    raise exception 'FALHA T1: Tabelas sem RLS habilitada: %', v_missing_rls;
  end if;

  -- TESTE 2: Presenca dos indices GiST e GIN Trigram criticos
  select array_agg(idx_name)
  into v_missing_indexes
  from unnest(array[
    'idx_bookings_org_window_gist',
    'idx_reservation_holds_org_item_window_gist',
    'idx_customers_full_name_trgm',
    'idx_items_name_trgm',
    'idx_outbox_pending_schedule'
  ]) as idx_name
  where not exists (
    select 1 from pg_indexes
    where schemaname = 'public' and indexname = idx_name
  );

  if v_missing_indexes is not null then
    raise exception 'FALHA T2: Indices ausentes na 003: %', v_missing_indexes;
  end if;

  -- TESTE 3: Fixture multi-tenant + Acervo com avaria/manutencao
  insert into public.organizations (name, slug, whatsapp_number)
  values ('Decoracao Regressao A', 'reg-org-a-' || substr(gen_random_uuid()::text, 1, 8), '5548999990001')
  returning id into v_org_a;

  insert into public.organizations (name, slug, whatsapp_number)
  values ('Decoracao Regressao B', 'reg-org-b-' || substr(gen_random_uuid()::text, 1, 8), '5548999990002')
  returning id into v_org_b;

  insert into public.customers (organization_id, full_name, whatsapp)
  values (v_org_a, 'Maria Regressao', '5548999991111')
  returning id into v_customer_a;

  insert into public.items (
    organization_id, name, category, item_kind,
    total_qty, maintenance_qty, damaged_qty, lost_qty,
    rental_price_cents, acquisition_cost_cents, prep_hours, cleanup_hours
  )
  values (
    v_org_a, 'Estrutura Painel Redondo 1.5m', 'estruturas', 'reusable',
    5, 1, 1, 0,
    8000, 12000, 4, 12
  )
  returning id into v_structure_id;

  insert into public.items (
    organization_id, name, category, item_kind,
    total_qty, rental_price_cents, acquisition_cost_cents, prep_hours, cleanup_hours
  )
  values (
    v_org_a, 'Balao Latex Arco', 'baloes', 'consumable',
    100, 150, 50, 0, 0
  )
  returning id into v_balloon_id;

  insert into public.kits (organization_id, name, slug, theme, rental_price_cents)
  values (v_org_a, 'Kit Safari', 'kit-safari-reg', 'Safari', 15700)
  returning id into v_kit_safari_id;

  insert into public.kits (organization_id, name, slug, theme, rental_price_cents)
  values (v_org_a, 'Kit Jardim', 'kit-jardim-reg', 'Jardim', 17900)
  returning id into v_kit_jardim_id;

  insert into public.kit_items (kit_id, item_id, qty_required) values
    (v_kit_safari_id, v_structure_id, 1),
    (v_kit_jardim_id, v_structure_id, 1);

  v_avail := public.get_available_qty_v2(
    v_org_a,
    v_structure_id,
    '2026-12-04T14:00:00Z'::timestamptz,
    '2026-12-07T12:00:00Z'::timestamptz,
    null
  );
  if v_avail <> 3 then
    raise exception 'FALHA T3: Esperado 3 estruturas livres (5 - 1 manut - 1 avaria), obtido %', v_avail;
  end if;

  -- TESTE 4: Reserva Sex->Seg com Kit Safari (2 kits) + Hold proprio liberado + Outbox idempotente
  insert into public.bookings (
    organization_id, customer_id, code, status,
    event_date, pickup_at, return_at, total_cents, deposit_cents
  )
  values (
    v_org_a, v_customer_a, 'REG-001', 'quoted',
    '2026-12-05', '2026-12-04T14:00:00Z', '2026-12-07T12:00:00Z', 15700, 5000
  )
  returning id into v_booking_1;

  insert into public.booking_items (booking_id, organization_id, kit_id, quantity, unit_price_cents, line_total_cents)
  values (v_booking_1, v_org_a, v_kit_safari_id, 2, 15700, 31400);

  insert into public.reservation_holds (
    organization_id, booking_id, item_id, quantity, pickup_at, return_at, expires_at
  )
  values (
    v_org_a, v_booking_1, v_structure_id, 2,
    '2026-12-04T14:00:00Z', '2026-12-07T12:00:00Z', now() + interval '30 minutes'
  )
  returning id into v_hold_id;

  perform public.confirm_booking_atomic(v_booking_1);

  if exists (select 1 from public.reservation_holds where id = v_hold_id and released_at is null) then
    raise exception 'FALHA T4a: Hold proprio da reserva confirmada nao foi liberado.';
  end if;

  select count(*) into v_outbox_count
  from public.domain_outbox_events
  where organization_id = v_org_a
    and aggregate_id = v_booking_1
    and event_type = 'booking.confirmed';

  if v_outbox_count <> 1 then
    raise exception 'FALHA T4b: Esperado 1 evento booking.confirmed na outbox, obtido %', v_outbox_count;
  end if;

  v_outbox_id_1 := public.enqueue_outbox_event(
    v_org_a, 'booking', v_booking_1, 'booking.confirmed', 'booking.confirmed:' || v_booking_1::text, '{}'::jsonb
  );
  v_outbox_id_2 := public.enqueue_outbox_event(
    v_org_a, 'booking', v_booking_1, 'booking.confirmed', 'booking.confirmed:' || v_booking_1::text, '{}'::jsonb
  );
  if v_outbox_id_1 <> v_outbox_id_2 then
    raise exception 'FALHA T4c: Idempotencia da outbox violada.';
  end if;

  -- TESTE 5: Janela GiST com buffer (prep 4h + cleanup 12h = 16h)
  v_avail := public.get_available_qty_v2(
    v_org_a,
    v_structure_id,
    '2026-12-08T02:00:00Z'::timestamptz,
    '2026-12-09T12:00:00Z'::timestamptz,
    null
  );
  if v_avail <> 1 then
    raise exception 'FALHA T5a: Janela de limpeza GiST nao bloqueou conflito (esperado 1, obtido %)', v_avail;
  end if;

  v_avail := public.get_available_qty_v2(
    v_org_a,
    v_structure_id,
    '2026-12-08T04:00:00Z'::timestamptz,
    '2026-12-09T12:00:00Z'::timestamptz,
    null
  );
  if v_avail <> 3 then
    raise exception 'FALHA T5b: Apos buffer esperado 3 livres, obtido %', v_avail;
  end if;

  -- TESTE 6: Double-booking bloqueado com componente compartilhado entre kits
  insert into public.bookings (
    organization_id, customer_id, code, status,
    event_date, pickup_at, return_at, total_cents
  )
  values (
    v_org_a, v_customer_a, 'REG-002', 'quoted',
    '2026-12-05', '2026-12-04T15:00:00Z', '2026-12-07T11:00:00Z', 35800
  )
  returning id into v_booking_2;

  insert into public.booking_items (booking_id, organization_id, kit_id, quantity, unit_price_cents, line_total_cents)
  values (v_booking_2, v_org_a, v_kit_jardim_id, 2, 17900, 35800);

  v_error_caught := false;
  begin
    perform public.confirm_booking_atomic(v_booking_2);
  exception when others then
    v_error_caught := true;
  end;

  if not v_error_caught then
    raise exception 'FALHA T6: Double-booking com componente compartilhado nao foi bloqueado.';
  end if;

  -- TESTE 7: Consumiveis permanecem baixados apos status = returned
  insert into public.bookings (
    organization_id, customer_id, code, status,
    event_date, pickup_at, return_at, total_cents
  )
  values (
    v_org_a, v_customer_a, 'REG-BAL-1', 'returned',
    '2026-11-20', '2026-11-19T14:00:00Z', '2026-11-21T12:00:00Z', 4500
  )
  returning id into v_booking_balloon;

  insert into public.booking_items (booking_id, organization_id, item_id, quantity, unit_price_cents, line_total_cents)
  values (v_booking_balloon, v_org_a, v_balloon_id, 30, 150, 4500);

  v_avail := public.get_available_qty_v2(
    v_org_a,
    v_balloon_id,
    '2026-12-10T10:00:00Z'::timestamptz,
    '2026-12-11T10:00:00Z'::timestamptz,
    null
  );
  if v_avail <> 70 then
    raise exception 'FALHA T7: Consumivel devolvido nao manteve baixa (esperado 70, obtido %)', v_avail;
  end if;

  -- TESTE 8: Rollup Financeiro (sinal + saldo sem duplicar receita + caucao isolada + estorno in-place)
  insert into public.payments (booking_id, organization_id, kind, status, amount_cents, paid_at) values
    (v_booking_1, v_org_a, 'deposit', 'paid', 5000, now()),
    (v_booking_1, v_org_a, 'security_deposit', 'refunded', 10000, now()),
    (v_booking_1, v_org_a, 'balance', 'pending', 10700, null);

  perform public.refresh_org_monthly_financial_rollup(v_org_a, '2026-12-01'::date);

  select * into v_rollup
  from public.org_monthly_financial_rollup
  where organization_id = v_org_a and month_start = '2026-12-01'::date;

  if v_rollup.contracted_cents <> 15700 or v_rollup.received_cents <> 5000 or v_rollup.pending_cents <> 10700 then
    raise exception 'FALHA T8a: Rollup parcial incorreto (contratado %, recebido %, pendente %)',
      v_rollup.contracted_cents, v_rollup.received_cents, v_rollup.pending_cents;
  end if;

  update public.payments
  set status = 'paid', paid_at = now()
  where booking_id = v_booking_1 and kind = 'balance';

  perform public.refresh_org_monthly_financial_rollup(v_org_a, '2026-12-01'::date);

  select * into v_rollup
  from public.org_monthly_financial_rollup
  where organization_id = v_org_a and month_start = '2026-12-01'::date;

  if v_rollup.contracted_cents <> 15700 or v_rollup.received_cents <> 15700 or v_rollup.pending_cents <> 0 then
    raise exception 'FALHA T8b: Rollup apos saldo final incorreto (contratado %, recebido %, pendente %)',
      v_rollup.contracted_cents, v_rollup.received_cents, v_rollup.pending_cents;
  end if;

  update public.payments
  set status = 'refunded'
  where booking_id = v_booking_1 and kind = 'deposit';

  perform public.refresh_org_monthly_financial_rollup(v_org_a, '2026-12-01'::date);

  select * into v_rollup
  from public.org_monthly_financial_rollup
  where organization_id = v_org_a and month_start = '2026-12-01'::date;

  if v_rollup.received_cents <> 10700 or v_rollup.refunded_cents <> 5000 then
    raise exception 'FALHA T8c: Estorno in-place duplicou deducao (recebido %, refunded %)',
      v_rollup.received_cents, v_rollup.refunded_cents;
  end if;

  -- TESTE 9: Rollup de ROI de acervo
  perform public.refresh_item_roi_rollup(v_org_a);

  select * into v_roi
  from public.item_roi_rollup
  where organization_id = v_org_a and item_id = v_balloon_id;

  if v_roi.rentals_count <> 1 or v_roi.gross_revenue_cents <> 4500 then
    raise exception 'FALHA T9: ROI de item incorreto (rentals %, gross %)',
      v_roi.rentals_count, v_roi.gross_revenue_cents;
  end if;

  -- TESTE 10: Seguranca de privilegios (PUBLIC/anon bloqueados nas RPCs criticas)
  if has_function_privilege('public', 'public.claim_outbox_events(integer, integer)', 'execute') then
    raise exception 'FALHA T10a: claim_outbox_events nao pode ter EXECUTE para PUBLIC.';
  end if;

  if has_function_privilege('public', 'public.confirm_booking_atomic(uuid)', 'execute') then
    raise exception 'FALHA T10b: confirm_booking_atomic nao pode ter EXECUTE para PUBLIC.';
  end if;

  if v_org_b is null then
    raise exception 'FALHA T10c: Fixture org_b ausente.';
  end if;

  raise notice 'SUCESSO: Todos os 10 testes de regressao SQL (001 + 002 + 003) passaram.';
end $$;

rollback;
