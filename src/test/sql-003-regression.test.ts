import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const DB_DIR = path.resolve(process.cwd(), "docs/database");
const sql001 = readFileSync(path.join(DB_DIR, "001_initial_schema.sql"), "utf8");
const sql002 = readFileSync(path.join(DB_DIR, "002_saas_enterprise_schema.sql"), "utf8");
const sql003 = readFileSync(path.join(DB_DIR, "003_performance_and_outbox.sql"), "utf8");
const regressionSql = readFileSync(path.join(DB_DIR, "tests/003_regression.sql"), "utf8");

describe("Regressao Contratual SQL 003 (Performance GiST, Outbox e Rollups)", () => {
  it("habilita extensoes btree_gist, pg_trgm e unaccent de forma idempotente", () => {
    expect(sql003).toMatch(/create extension if not exists btree_gist;/i);
    expect(sql003).toMatch(/create extension if not exists pg_trgm;/i);
    expect(sql003).toMatch(/create extension if not exists unaccent;/i);
  });

  it("cria colunas tstzrange e indices GiST parciais em bookings e holds", () => {
    expect(sql003).toMatch(/add column if not exists booking_window tstzrange/i);
    expect(sql003).toMatch(/add column if not exists hold_window tstzrange/i);
    expect(sql003).toMatch(
      /idx_bookings_org_window_gist[\s\S]+using gist \(organization_id, booking_window\)/i,
    );
    expect(sql003).toMatch(/idx_reservation_holds_org_item_window_gist[\s\S]+using gist/i);
  });

  it("cria indices GIN trigram para busca global em clientes, itens e kits", () => {
    expect(sql003).toMatch(/idx_customers_full_name_trgm[\s\S]+gin_trgm_ops/i);
    expect(sql003).toMatch(/idx_customers_whatsapp_trgm[\s\S]+gin_trgm_ops/i);
    expect(sql003).toMatch(/idx_items_name_trgm[\s\S]+gin_trgm_ops/i);
    expect(sql003).toMatch(/idx_kits_name_theme_trgm[\s\S]+gin_trgm_ops/i);
  });

  it("define outbox idempotente com SKIP LOCKED e acesso restrito a service_role", () => {
    expect(sql003).toMatch(/create table if not exists public\.domain_outbox_events/i);
    expect(sql003).toMatch(/unique \(organization_id, idempotency_key\)/i);
    expect(sql003).toMatch(/for update skip locked/i);
    expect(sql003).toMatch(/alter table public\.domain_outbox_events enable row level security;/i);
    expect(sql003).toMatch(/revoke all on function public\.claim_outbox_events/i);
    expect(sql003).toMatch(/revoke all on function public\.complete_outbox_event/i);
    expect(sql003).toMatch(/revoke all on function public\.confirm_booking_atomic/i);
  });

  it("atualiza confirm_booking_atomic com timeouts, v2 e evento outbox", () => {
    expect(sql003).toMatch(/set_config\('lock_timeout', '3000ms', true\)/i);
    expect(sql003).toMatch(/set_config\('statement_timeout', '8000ms', true\)/i);
    expect(sql003).toMatch(/public\.get_available_qty_v2\(/i);
    expect(sql003).toMatch(/enqueue_outbox_event\([\s\S]+'booking\.confirmed'/i);
  });

  it("cria rollups financeiros e de ROI com RLS bloqueando perfis operacionais", () => {
    expect(sql003).toMatch(/create table if not exists public\.org_monthly_financial_rollup/i);
    expect(sql003).toMatch(/create table if not exists public\.item_roi_rollup/i);
    expect(sql003).toMatch(
      /alter table public\.org_monthly_financial_rollup enable row level security;/i,
    );
    expect(sql003).toMatch(/alter table public\.item_roi_rollup enable row level security;/i);
    expect(sql003).toMatch(
      /fin_rollup_select_financial[\s\S]+has_module_permission\(organization_id, 'financial'/i,
    );
    expect(sql003).toMatch(
      /item_roi_select_financial[\s\S]+has_module_permission\(organization_id, 'financial'/i,
    );
  });

  it("isola caucao e evita dupla deducao em estorno in-place no rollup", () => {
    expect(sql003).toMatch(/when p\.kind = 'security_deposit' and p\.status = 'paid'/i);
    expect(sql003).toMatch(/as explicit_refund_cents/i);
    expect(sql003).toMatch(/as in_place_refund_cents/i);
  });

  it("mantem compatibilidade com 001, 002 e suite pgSQL reversivel", () => {
    expect(sql001).toMatch(/create table if not exists public\.bookings/i);
    expect(sql002).toMatch(/create table if not exists public\.reservation_holds/i);
    expect(regressionSql).toMatch(/^[\s\S]*begin;[\s\S]*rollback;\s*$/i);
    expect(regressionSql).toMatch(/FALHA T10a:/);
    expect(regressionSql).toMatch(/FALHA T8c:/);
  });

  it("nao contem placeholders nem segredos hardcoded nos scripts SQL", () => {
    const combined = `${sql003}\n${regressionSql}`;
    expect(combined).not.toMatch(/\bTODO\b|\bFIXME\b/i);
    expect(combined).not.toMatch(
      /(sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{30,}|AIza[0-9A-Za-z_-]{35}|whsec_[A-Za-z0-9]{20,})/,
    );
  });
});
