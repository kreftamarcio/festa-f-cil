-- =============================================================================
-- Festa Facil SaaS - Schema Enterprise v2 (Aditivo sobre 001_initial_schema.sql)
-- Alvo: Supabase (PostgreSQL 15+)
--
-- IMPORTANTE (Lovable.dev):
-- Este arquivo vive em docs/database/ para respeitar o AGENTS.md da Lovable
-- (nao criar arquivos manualmente em supabase/migrations/).
-- Aplique primeiro docs/database/001_initial_schema.sql e depois este arquivo
-- via chat da Lovable para manter os tipos TypeScript sincronizados.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. NOVOS ENUMS (IDEMPOTENTES)
-- -----------------------------------------------------------------------------
do $$ begin
  create type public.staff_role as enum (
    'owner',
    'admin',
    'manager',
    'seller',
    'attendant',
    'stock_clerk',
    'assembler',
    'driver',
    'financial'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.item_kind as enum (
    'reusable',
    'consumable',
    'service',
    'outsourced'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.unit_condition as enum (
    'available',
    'rented',
    'maintenance',
    'damaged',
    'lost',
    'retired'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.kit_tier as enum ('basic', 'intermediate', 'premium');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.service_mode as enum ('pegue_e_monte', 'custom_decoration', 'furniture_rental', 'corporate');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.commercial_status as enum (
    'draft',
    'quoted',
    'awaiting_approval',
    'approved',
    'lost',
    'cancelled'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.operational_status as enum (
    'pending_picking',
    'picking',
    'picked',
    'dispatched',
    'in_use',
    'returned_pending_inspection',
    'completed',
    'overdue'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.financial_status as enum (
    'unpaid',
    'deposit_paid',
    'partially_paid',
    'paid',
    'overdue',
    'refunded'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.contract_status as enum (
    'not_generated',
    'sent',
    'signed',
    'amended',
    'voided'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.financial_account_type as enum (
    'cash',
    'pix',
    'bank_account',
    'credit_card',
    'debit_card',
    'digital_wallet'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.storefront_mode as enum ('quote_only', 'online_booking');
exception when duplicate_object then null; end $$;

-- -----------------------------------------------------------------------------
-- 2. MULTI-EMPRESA, FILIAIS E RBAC GRANULAR (9 PERFIS)
-- -----------------------------------------------------------------------------
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  legal_name text not null,
  trade_name text not null,
  document_id text,
  responsible_name text,
  phone text,
  whatsapp text,
  email text,
  instagram text,
  logo_url text,
  brand_colors jsonb not null default '{}'::jsonb,
  address_json jsonb not null default '{}'::jsonb,
  business_hours jsonb not null default '{}'::jsonb,
  pickup_return_rules text,
  rental_rules text,
  cancellation_policy text,
  damage_policy text,
  default_deposit_percent smallint not null default 50 check (default_deposit_percent between 0 and 100),
  share_stock_across_companies boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_companies_org on public.companies(organization_id);

create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null,
  code text,
  address_json jsonb not null default '{}'::jsonb,
  phone text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_branches_company on public.branches(company_id);

create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  branch_id uuid references public.branches(id) on delete set null,
  user_id uuid not null references auth.users(id) on delete cascade,
  staff_role public.staff_role not null default 'attendant',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, user_id, company_id)
);

create index if not exists idx_memberships_org_user on public.memberships(organization_id, user_id);

create table if not exists public.role_permissions (
  staff_role public.staff_role not null,
  module text not null,
  can_view boolean not null default false,
  can_create boolean not null default false,
  can_edit boolean not null default false,
  can_delete boolean not null default false,
  can_export boolean not null default false,
  primary key (staff_role, module)
);

-- Seed da matriz RBAC: perfis operacionais nao acessam financeiro
insert into public.role_permissions (staff_role, module, can_view, can_create, can_edit, can_delete, can_export)
values
  ('owner',       'financial', true,  true,  true,  true,  true),
  ('admin',       'financial', true,  true,  true,  true,  true),
  ('manager',     'financial', true,  true,  true,  false, true),
  ('financial',   'financial', true,  true,  true,  false, true),
  ('seller',      'financial', false, false, false, false, false),
  ('attendant',   'financial', false, false, false, false, false),
  ('stock_clerk', 'financial', false, false, false, false, false),
  ('assembler',   'financial', false, false, false, false, false),
  ('driver',      'financial', false, false, false, false, false),
  ('owner',       'inventory', true,  true,  true,  true,  true),
  ('admin',       'inventory', true,  true,  true,  true,  true),
  ('manager',     'inventory', true,  true,  true,  true,  true),
  ('stock_clerk', 'inventory', true,  true,  true,  false, true),
  ('assembler',   'inventory', true,  false, false, false, false),
  ('driver',      'inventory', true,  false, false, false, false),
  ('seller',      'inventory', true,  false, false, false, false),
  ('attendant',   'inventory', true,  false, false, false, false),
  ('financial',   'inventory', true,  false, false, false, false)
on conflict (staff_role, module) do update set
  can_view = excluded.can_view,
  can_create = excluded.can_create,
  can_edit = excluded.can_edit,
  can_delete = excluded.can_delete,
  can_export = excluded.can_export;

create or replace function public.has_module_permission(
  p_org_id uuid,
  p_module text,
  p_action text default 'view'
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.memberships m
    join public.role_permissions rp on rp.staff_role = m.staff_role
    where m.organization_id = p_org_id
      and m.user_id = auth.uid()
      and m.active = true
      and rp.module = p_module
      and case p_action
        when 'view'   then rp.can_view
        when 'create' then rp.can_create
        when 'edit'   then rp.can_edit
        when 'delete' then rp.can_delete
        when 'export' then rp.can_export
        else false
      end
  )
  or public.has_org_role(p_org_id, array['owner', 'admin']::public.org_role[]);
$$;

-- -----------------------------------------------------------------------------
-- 3. SUPER ADMIN, CUPONS, CHAMADOS E AUDITORIA
-- -----------------------------------------------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_percent smallint check (discount_percent between 1 and 100),
  discount_cents integer check (discount_cents > 0),
  max_redemptions integer check (max_redemptions > 0),
  redemptions_count integer not null default 0 check (redemptions_count >= 0),
  valid_until timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check ((discount_percent is not null)::int + (discount_cents is not null)::int = 1)
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  created_by uuid references auth.users(id),
  subject text not null,
  description text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  actor_user_id uuid references auth.users(id),
  actor_role text,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  reason text,
  before_data jsonb,
  after_data jsonb,
  ip_address inet,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_org_created on public.audit_logs(organization_id, created_at desc);

-- -----------------------------------------------------------------------------
-- 4. CRM KANBAN (10 ETAPAS), LEADS E ATIVIDADES
-- -----------------------------------------------------------------------------
create table if not exists public.crm_stages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  position smallint not null,
  code text not null,
  name text not null,
  is_won boolean not null default false,
  is_lost boolean not null default false,
  unique (organization_id, code)
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  stage_id uuid references public.crm_stages(id) on delete set null,
  assigned_to uuid references auth.users(id),
  source text,
  theme_interest text,
  desired_event_date date,
  estimated_value_cents integer not null default 0 check (estimated_value_cents >= 0),
  lost_reason text,
  tags text[] not null default '{}',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_leads_org_stage on public.leads(organization_id, stage_id);

create table if not exists public.crm_activities (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete cascade,
  assigned_to uuid references auth.users(id),
  title text not null,
  due_at timestamptz,
  completed_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 5. EVOLUCAO DO ACERVO, UNIDADES QR, MANUTENCAO E HOLDS TEMPORARIOS
-- -----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  parent_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null,
  unique (organization_id, slug)
);

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  document_id text,
  phone text,
  email text,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.items
  add column if not exists company_id uuid references public.companies(id) on delete set null,
  add column if not exists branch_id uuid references public.branches(id) on delete set null,
  add column if not exists category_id uuid references public.categories(id) on delete set null,
  add column if not exists supplier_id uuid references public.suppliers(id) on delete set null,
  add column if not exists internal_code text,
  add column if not exists item_kind public.item_kind not null default 'reusable',
  add column if not exists theme text,
  add column if not exists color text,
  add column if not exists size_label text,
  add column if not exists material text,
  add column if not exists dimensions_cm text,
  add column if not exists weight_grams integer check (weight_grams is null or weight_grams >= 0),
  add column if not exists acquisition_cost_cents integer not null default 0 check (acquisition_cost_cents >= 0),
  add column if not exists acquired_at date,
  add column if not exists physical_location text,
  add column if not exists barcode text,
  add column if not exists qr_code text,
  add column if not exists maintenance_qty integer not null default 0 check (maintenance_qty >= 0),
  add column if not exists damaged_qty integer not null default 0 check (damaged_qty >= 0),
  add column if not exists lost_qty integer not null default 0 check (lost_qty >= 0);

alter table public.kits
  add column if not exists company_id uuid references public.companies(id) on delete set null,
  add column if not exists tier public.kit_tier not null default 'basic',
  add column if not exists promo_price_cents integer check (promo_price_cents is null or promo_price_cents >= 0),
  add column if not exists replacement_cost_cents integer not null default 0 check (replacement_cost_cents >= 0),
  add column if not exists assembly_instructions text,
  add column if not exists video_url text;

create table if not exists public.inventory_units (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete set null,
  item_id uuid not null references public.items(id) on delete cascade,
  unit_code text not null,
  qr_payload text not null,
  condition public.unit_condition not null default 'available',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, unit_code)
);

create table if not exists public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  unit_id uuid references public.inventory_units(id) on delete set null,
  from_branch_id uuid references public.branches(id) on delete set null,
  to_branch_id uuid references public.branches(id) on delete set null,
  booking_id uuid references public.bookings(id) on delete set null,
  movement_type text not null check (
    movement_type in ('purchase', 'transfer', 'consumption', 'damage', 'maintenance_in', 'maintenance_out', 'loss', 'adjustment')
  ),
  quantity_delta integer not null,
  reason text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.maintenance_orders (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  unit_id uuid references public.inventory_units(id) on delete set null,
  quantity integer not null default 1 check (quantity > 0),
  status text not null default 'open' check (status in ('open', 'in_progress', 'completed', 'scrapped')),
  cost_cents integer not null default 0 check (cost_cents >= 0),
  description text,
  opened_at timestamptz not null default now(),
  closed_at timestamptz
);

create table if not exists public.reservation_holds (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  quantity integer not null check (quantity > 0),
  pickup_at timestamptz not null,
  return_at timestamptz not null,
  expires_at timestamptz not null,
  released_at timestamptz,
  created_at timestamptz not null default now(),
  check (return_at > pickup_at)
);

create index if not exists idx_reservation_holds_active
  on public.reservation_holds(organization_id, item_id, expires_at)
  where released_at is null;

-- -----------------------------------------------------------------------------
-- 6. EVOLUCAO DE RESERVAS (4 EIXOS DE STATUS), DECORACAO PERSONALIZADA E LOGISTICA
-- -----------------------------------------------------------------------------
alter table public.bookings
  add column if not exists company_id uuid references public.companies(id) on delete set null,
  add column if not exists branch_id uuid references public.branches(id) on delete set null,
  add column if not exists service_mode public.service_mode not null default 'pegue_e_monte',
  add column if not exists commercial_status public.commercial_status not null default 'draft',
  add column if not exists operational_status public.operational_status not null default 'pending_picking',
  add column if not exists financial_status public.financial_status not null default 'unpaid',
  add column if not exists contract_status public.contract_status not null default 'not_generated',
  add column if not exists quote_valid_until timestamptz,
  add column if not exists theme text,
  add column if not exists seller_id uuid references auth.users(id);

create table if not exists public.custom_decoration_projects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  briefing text,
  color_palette text[],
  venue_measurements text,
  balloon_qty integer not null default 0 check (balloon_qty >= 0),
  estimated_materials_cents integer not null default 0 check (estimated_materials_cents >= 0),
  estimated_labor_cents integer not null default 0 check (estimated_labor_cents >= 0),
  estimated_freight_cents integer not null default 0 check (estimated_freight_cents >= 0),
  actual_cost_cents integer not null default 0 check (actual_cost_cents >= 0),
  setup_at timestamptz,
  teardown_at timestamptz,
  reference_photo_urls text[] not null default '{}',
  approved_by_customer_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.delivery_orders (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  booking_id uuid not null references public.bookings(id) on delete cascade,
  driver_id uuid references auth.users(id),
  direction text not null check (direction in ('delivery', 'pickup_return', 'setup', 'teardown')),
  scheduled_at timestamptz not null,
  address_json jsonb not null default '{}'::jsonb,
  distance_km numeric(8, 2),
  fee_cents integer not null default 0 check (fee_cents >= 0),
  status text not null default 'scheduled' check (status in ('scheduled', 'en_route', 'arrived', 'completed', 'failed')),
  completed_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 7. FINANCEIRO COMPLETO (CONTAS, RECEBER/PAGAR, FLUXO DE CAIXA, MARKETING)
-- -----------------------------------------------------------------------------
create table if not exists public.financial_accounts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  name text not null,
  account_type public.financial_account_type not null,
  initial_balance_cents integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.expense_categories (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  kind text not null check (kind in ('fixed', 'variable', 'commission', 'investment', 'partner_draw', 'tax')),
  unique (organization_id, name)
);

create table if not exists public.payables (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  category_id uuid references public.expense_categories(id) on delete set null,
  account_id uuid references public.financial_accounts(id) on delete set null,
  supplier_id uuid references public.suppliers(id) on delete set null,
  description text not null,
  amount_cents integer not null check (amount_cents > 0),
  due_date date not null,
  paid_at timestamptz,
  status text not null default 'pending' check (status in ('pending', 'paid', 'overdue', 'cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.marketing_spend (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  channel text not null,
  period_start date not null,
  period_end date not null,
  spend_cents integer not null check (spend_cents >= 0),
  leads_attributed integer not null default 0 check (leads_attributed >= 0),
  notes text,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 8. CONTRATOS IMUTAVEIS E VERSIONAMENTO
-- -----------------------------------------------------------------------------
create table if not exists public.contract_templates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  name text not null,
  body_markdown text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contract_versions (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.contracts(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  version_number integer not null check (version_number > 0),
  is_addendum boolean not null default false,
  body_snapshot text not null,
  signed_at timestamptz,
  signer_name text,
  signer_document text,
  signer_ip inet,
  created_at timestamptz not null default now(),
  unique (contract_id, version_number)
);

-- Bloqueia alteracao ou exclusao silenciosa de contratos e aditivos ja assinados
create or replace function public.prevent_signed_contract_mutation()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'DELETE' then
    if old.signed_at is not null then
      raise exception 'Contratos ou aditivos assinados nao podem ser excluidos.';
    end if;
    return old;
  end if;

  if old.signed_at is not null and (
    new.body_snapshot is distinct from old.body_snapshot
    or new.signer_name is distinct from old.signer_name
    or new.signer_document is distinct from old.signer_document
    or new.signer_ip is distinct from old.signer_ip
    or new.signed_at is distinct from old.signed_at
  ) then
    raise exception 'Contratos assinados sao imutaveis. Crie um aditivo em contract_versions.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_contracts_immutable_when_signed on public.contracts;
create trigger trg_contracts_immutable_when_signed
  before update or delete on public.contracts
  for each row execute function public.prevent_signed_contract_mutation();

drop trigger if exists trg_contract_versions_immutable_when_signed on public.contract_versions;
create trigger trg_contract_versions_immutable_when_signed
  before update or delete on public.contract_versions
  for each row execute function public.prevent_signed_contract_mutation();

-- RPCs publicas seguras por token (sem SELECT publico na tabela contracts)
create or replace function public.get_contract_by_token(p_token uuid)
returns table (
  contract_id uuid,
  booking_code text,
  organization_name text,
  body_snapshot text,
  signed_at timestamptz,
  signer_name text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    c.id,
    b.code,
    o.name,
    c.body_snapshot,
    c.signed_at,
    c.signer_name
  from public.contracts c
  join public.bookings b on b.id = c.booking_id
  join public.organizations o on o.id = c.organization_id
  where c.sign_token = p_token;
$$;

create or replace function public.sign_contract_by_token(
  p_token uuid,
  p_signer_name text,
  p_signer_document text,
  p_ip inet default null,
  p_user_agent text default null
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_contract public.contracts%rowtype;
begin
  select * into v_contract
  from public.contracts
  where sign_token = p_token
  for update;

  if not found then
    raise exception 'Contrato nao encontrado';
  end if;

  if v_contract.signed_at is not null then
    raise exception 'Contrato ja foi assinado anteriormente';
  end if;

  update public.contracts
  set
    signed_at = now(),
    signer_name = trim(p_signer_name),
    signer_document = trim(p_signer_document),
    signer_ip = p_ip,
    signer_user_agent = p_user_agent
  where id = v_contract.id;

  update public.bookings
  set contract_status = 'signed'
  where id = v_contract.booking_id;

  return true;
end;
$$;

-- -----------------------------------------------------------------------------
-- 9. WHATSAPP OFICIAL E LOJA VIRTUAL (STOREFRONTS)
-- -----------------------------------------------------------------------------
create table if not exists public.whatsapp_accounts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  phone_number_id text not null,
  display_phone text not null,
  waba_id text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.whatsapp_conversations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  account_id uuid not null references public.whatsapp_accounts(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  assigned_to uuid references auth.users(id),
  customer_wa_id text not null,
  status text not null default 'open' check (status in ('open', 'bot', 'waiting_human', 'closed')),
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  conversation_id uuid not null references public.whatsapp_conversations(id) on delete cascade,
  direction text not null check (direction in ('inbound', 'outbound')),
  provider_message_id text unique,
  body text not null,
  delivery_status text not null default 'queued',
  created_at timestamptz not null default now()
);

create table if not exists public.storefronts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  subdomain_slug text not null unique,
  custom_domain text unique,
  mode public.storefront_mode not null default 'quote_only',
  meta_pixel_id text,
  ga4_measurement_id text,
  theme_config jsonb not null default '{}'::jsonb,
  active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 10. MOTOR DE DISPONIBILIDADE V2 (INCLUI AVARIA, MANUTENCAO, CONSUMIVEIS E HOLDS)
-- -----------------------------------------------------------------------------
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
      greatest(0, i.total_qty - i.maintenance_qty - i.damaged_qty - i.lost_qty) as usable_qty,
      i.prep_hours,
      i.cleanup_hours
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
    select coalesce(public.get_available_qty(p_org_id, p_item_id, p_pickup_at, p_return_at, p_exclude_booking_id), 0) as base_avail,
           (select total_qty from public.items where id = p_item_id) as raw_total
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
      and tstzrange(
            h.pickup_at - make_interval(hours => b.prep_hours),
            h.return_at + make_interval(hours => b.cleanup_hours),
            '[)'
          )
          &&
          tstzrange(
            p_pickup_at - make_interval(hours => b.prep_hours),
            p_return_at + make_interval(hours => b.cleanup_hours),
            '[)'
          )
  )
  select greatest(0, b.usable_qty - (cu.raw_total - cu.base_avail) - cr.consumed_qty - ah.hold_qty)
  from base b
  cross join confirmed_used cu
  cross join consumed_returned cr
  cross join active_holds ah;
$$;

-- -----------------------------------------------------------------------------
-- 11. ROW LEVEL SECURITY (RLS) EM 100% DAS NOVAS TABELAS E REFORCO FINANCEIRO
-- -----------------------------------------------------------------------------
alter table public.companies enable row level security;
alter table public.branches enable row level security;
alter table public.memberships enable row level security;
alter table public.role_permissions enable row level security;
alter table public.coupons enable row level security;
alter table public.support_tickets enable row level security;
alter table public.audit_logs enable row level security;
alter table public.crm_stages enable row level security;
alter table public.leads enable row level security;
alter table public.crm_activities enable row level security;
alter table public.categories enable row level security;
alter table public.suppliers enable row level security;
alter table public.inventory_units enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.maintenance_orders enable row level security;
alter table public.reservation_holds enable row level security;
alter table public.custom_decoration_projects enable row level security;
alter table public.delivery_orders enable row level security;
alter table public.financial_accounts enable row level security;
alter table public.expense_categories enable row level security;
alter table public.payables enable row level security;
alter table public.marketing_spend enable row level security;
alter table public.contract_templates enable row level security;
alter table public.contract_versions enable row level security;
alter table public.whatsapp_accounts enable row level security;
alter table public.whatsapp_conversations enable row level security;
alter table public.whatsapp_messages enable row level security;
alter table public.storefronts enable row level security;

drop policy if exists "role_permissions_select_authenticated" on public.role_permissions;
create policy "role_permissions_select_authenticated" on public.role_permissions
  for select using (auth.uid() is not null);

-- memberships: leitura para membros da org; escrita restrita a owner/admin (evita escalacao de privilegio)
drop policy if exists "memberships_org_member" on public.memberships;
drop policy if exists "memberships_select_member" on public.memberships;
drop policy if exists "memberships_insert_admin" on public.memberships;
drop policy if exists "memberships_update_admin" on public.memberships;
drop policy if exists "memberships_delete_admin" on public.memberships;

create policy "memberships_select_member" on public.memberships
  for select using (public.is_org_member(organization_id));

create policy "memberships_insert_admin" on public.memberships
  for insert with check (
    public.has_org_role(organization_id, array['owner', 'admin']::public.org_role[])
  );

create policy "memberships_update_admin" on public.memberships
  for update using (
    public.has_org_role(organization_id, array['owner', 'admin']::public.org_role[])
  )
  with check (
    public.has_org_role(organization_id, array['owner', 'admin']::public.org_role[])
  );

create policy "memberships_delete_admin" on public.memberships
  for delete using (
    public.has_org_role(organization_id, array['owner', 'admin']::public.org_role[])
  );

-- Tabelas operacionais: membros da organizacao
do $$
declare
  t text;
begin
  foreach t in array array[
    'companies', 'branches', 'support_tickets',
    'crm_stages', 'leads', 'crm_activities', 'categories', 'suppliers',
    'inventory_units', 'inventory_movements', 'maintenance_orders',
    'reservation_holds', 'custom_decoration_projects', 'delivery_orders',
    'contract_templates', 'contract_versions', 'whatsapp_accounts',
    'whatsapp_conversations', 'whatsapp_messages', 'storefronts'
  ] loop
    execute format('drop policy if exists "%I_org_member" on public.%I;', t, t);
    execute format(
      'create policy "%I_org_member" on public.%I for all using (public.is_org_member(organization_id)) with check (public.is_org_member(organization_id));',
      t, t
    );
  end loop;
end $$;

-- Substitui a politica ampla payments_all_member (001) por controle granular do modulo financial
drop policy if exists "payments_all_member" on public.payments;

-- Tabelas financeiras (incluindo payments): politicas separadas por comando (SELECT/INSERT/UPDATE/DELETE)
do $$
declare
  t text;
begin
  foreach t in array array[
    'payments', 'financial_accounts', 'expense_categories', 'payables', 'marketing_spend'
  ] loop
    execute format('drop policy if exists "%I_financial_view" on public.%I;', t, t);
    execute format('drop policy if exists "%I_financial_write" on public.%I;', t, t);
    execute format('drop policy if exists "%I_financial_insert" on public.%I;', t, t);
    execute format('drop policy if exists "%I_financial_update" on public.%I;', t, t);
    execute format('drop policy if exists "%I_financial_delete" on public.%I;', t, t);

    execute format(
      'create policy "%I_financial_view" on public.%I for select using (public.has_module_permission(organization_id, ''financial'', ''view''));',
      t, t
    );
    execute format(
      'create policy "%I_financial_insert" on public.%I for insert with check (public.has_module_permission(organization_id, ''financial'', ''create''));',
      t, t
    );
    execute format(
      'create policy "%I_financial_update" on public.%I for update using (public.has_module_permission(organization_id, ''financial'', ''edit'')) with check (public.has_module_permission(organization_id, ''financial'', ''edit''));',
      t, t
    );
    execute format(
      'create policy "%I_financial_delete" on public.%I for delete using (public.has_module_permission(organization_id, ''financial'', ''delete''));',
      t, t
    );
  end loop;
end $$;

-- audit_logs: leitura apenas para owner/admin da org; escrita via service_role/triggers
drop policy if exists "audit_logs_select_admin" on public.audit_logs;
create policy "audit_logs_select_admin" on public.audit_logs
  for select using (
    organization_id is not null
    and public.has_org_role(organization_id, array['owner', 'admin']::public.org_role[])
  );

-- coupons: leitura/escrita apenas via service_role (Super Admin)
