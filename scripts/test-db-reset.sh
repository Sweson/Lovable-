#!/usr/bin/env bash
# Rebuilds the throwaway local Postgres database used by `npm run test:rls` /
# `npm run test:hidden` from scratch: local auth shim -> real migrations -> grants.
# Never points at a real Supabase project.
set -euo pipefail

DB_NAME="${TEST_DB_NAME:-motspel_test}"
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

sudo -u postgres psql -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS ${DB_NAME};"
sudo -u postgres psql -v ON_ERROR_STOP=1 -c "CREATE DATABASE ${DB_NAME};"
sudo -u postgres psql -v ON_ERROR_STOP=1 -d "${DB_NAME}" -f "${REPO_ROOT}/tests/rls/local-auth-shim.sql"

for f in "${REPO_ROOT}"/supabase/migrations/*.sql; do
  echo "Applying $(basename "$f")..."
  sudo -u postgres psql -v ON_ERROR_STOP=1 -d "${DB_NAME}" -f "$f"
done

sudo -u postgres psql -v ON_ERROR_STOP=1 -d "${DB_NAME}" -f "${REPO_ROOT}/tests/rls/local-grants.sql"

echo "Test database '${DB_NAME}' ready."
