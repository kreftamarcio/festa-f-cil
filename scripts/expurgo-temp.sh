#!/usr/bin/env bash
# Script de uso unico: roda uma vez no job autofix do CI e se apaga.
set -euo pipefail

sed -i \
  -e 's|^-- via chat da Lovable para manter os tipos TypeScript sincronizados\.$|-- via Supabase CLI ou SQL Editor.|' \
  docs/database/002_saas_enterprise_schema.sql

sed -i \
  -e 's|^-- Aplique via Supabase CLI ou SQL Editor: docs/database/001_initial_schema\.sql$|-- Aplique docs/database/001_initial_schema.sql via Supabase CLI ou SQL Editor,|' \
  docs/database/001_initial_schema.sql

rm -f scripts/expurgo-temp.sh
rmdir scripts 2>/dev/null || true
