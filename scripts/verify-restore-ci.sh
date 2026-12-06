#!/usr/bin/env bash
# Synthetic PostgreSQL data ONLY. Never run against production or a shared DB.
set -euo pipefail

expected='postgresql://postgres:ci_ephemeral_only_not_for_production@127.0.0.1:5432/emploidirect_ci'
if [[ "$TEST_DATABASE_URL" != "$expected" ]]; then
  echo 'Refusing a non-ephemeral PostgreSQL restore target.' >&2
  exit 2
fi
if [[ -z "$PG_CONTAINER" ]]; then
  echo 'Missing ephemeral GitHub Actions PostgreSQL service container.' >&2
  exit 2
fi

tempdir=$(mktemp -d)
trap 'rm -rf "$tempdir"' EXIT
dump="$tempdir/emploidirect-synthetic.dump"

# Earlier in this same CI job the integration test inserted synthetic users.
before=$(docker exec "$PG_CONTAINER" psql -U postgres -d emploidirect_ci -Atqc \
  "SELECT md5(data::text) FROM public.emploidirect_state WHERE singleton_id = 1")
count=$(docker exec "$PG_CONTAINER" psql -U postgres -d emploidirect_ci -Atqc \
  "SELECT jsonb_array_length(data->'users') FROM public.emploidirect_state WHERE singleton_id = 1")
if [[ -z "$before" || ! "$count" =~ ^[0-9]+$ || "$count" -lt 1 ]]; then
  echo 'Expected at least one synthetic row before backup.' >&2
  exit 1
fi

docker exec "$PG_CONTAINER" pg_dump -U postgres -d emploidirect_ci \
  --format=custom --table=public.emploidirect_state > "$dump"
test -s "$dump"

# Deliberately destroy synthetic users to verify the restore actually works.
docker exec "$PG_CONTAINER" psql -v ON_ERROR_STOP=1 -U postgres -d emploidirect_ci -c \
  "UPDATE public.emploidirect_state SET data = jsonb_set(data, '{users}', '[]'::jsonb) WHERE singleton_id = 1" >/dev/null
altered=$(docker exec "$PG_CONTAINER" psql -U postgres -d emploidirect_ci -Atqc \
  "SELECT md5(data::text) FROM public.emploidirect_state WHERE singleton_id = 1")
if [[ "$altered" == "$before" ]]; then
  echo 'Test mutation did not alter the disposable state.' >&2
  exit 1
fi

docker exec -i "$PG_CONTAINER" pg_restore -U postgres -d emploidirect_ci \
  --clean --if-exists --single-transaction --no-owner --no-privileges < "$dump"
after=$(docker exec "$PG_CONTAINER" psql -U postgres -d emploidirect_ci -Atqc \
  "SELECT md5(data::text) FROM public.emploidirect_state WHERE singleton_id = 1")
if [[ -z "$after" || "$after" != "$before" ]]; then
  echo 'The restore failed to reproduce the exact synthetic state.' >&2
  exit 1
fi
echo 'PASS: pg_dump/pg_restore recovered the exact synthetic data state.'
