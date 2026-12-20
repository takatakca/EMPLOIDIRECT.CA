#!/usr/bin/env bash
# Synthetic GitHub Actions fixture only. Never accept a restore URL or a live dump.
set -euo pipefail

expected='postgresql://postgres:ci_ephemeral_only_not_for_production@127.0.0.1:5432/emploidirect_ci'
if [[ "${GITHUB_ACTIONS:-}" != true || "${TEST_DATABASE_URL:-}" != "$expected" ||
      ! "${PG_CONTAINER:-}" =~ ^[0-9a-f]{64}$ ]]; then
  echo 'Refusing anything other than the ephemeral CI PostgreSQL service.' >&2
  exit 2
fi

readonly source_db=emploidirect_ci target_db=emploidirect_restore_ci
readonly proof="$(dirname "$0")/verify-restored-state.sql"
image=$(docker inspect --type container --format '{{.Image}}' "$PG_CONTAINER")
[[ "$image" =~ ^sha256:[0-9a-f]{64}$ ]]
[[ "$(docker inspect --type container --format '{{.Config.Image}}' "$PG_CONTAINER")" == postgres:16-alpine ]]

# Connect only over each container's own Unix socket. Refuse writes even on CI.
read_sql() {
  local container=$1 db=$2
  shift 2
  docker exec -i -e 'PGOPTIONS=-c default_transaction_read_only=on -c timezone=UTC' \
    "$container" psql -X -qAt -v ON_ERROR_STOP=1 -h /var/run/postgresql -U postgres -d "$db" "$@"
}

# Hash the entire row including updated_at. Require the integration test fixture
# with two workspaces, one approval, one retained application and a moderation record.
fingerprint() {
  read_sql "$1" "$2" <<'SQL'
    SELECT encode(sha256(convert_to(to_jsonb(s)::text, 'UTF8')), 'hex')
    FROM public.emploidirect_state s
    WHERE singleton_id = 1 AND data @> '{
      "users":[{"id":"ci-owner","approved":true},{"id":"ci-pending","approved":false}],
      "employerApprovals":[{"clientId":"11111111-1111-4111-8111-111111111111"}],
      "jobs":[{"id":"ci-job","moderationHistory":[{"decision":"approve"}]}],
      "applications":[{"id":"recent"}]
    }'::jsonb AND jsonb_array_length(data->'employerApprovals') = 1
              AND jsonb_array_length(data->'applications') = 1;
SQL
}

read_sql "$PG_CONTAINER" "$source_db" < "$proof"
before=$(fingerprint "$PG_CONTAINER" "$source_db")
[[ "$before" =~ ^[0-9a-f]{64}$ ]] || { echo 'CI fixture is missing or incomplete.' >&2; exit 1; }
identity='SELECT system_identifier FROM pg_control_system()'
source_id=$(read_sql "$PG_CONTAINER" "$source_db" -c "$identity")

# Use the service's exact image in a new, networkless cluster. No host ports,
# shared source volumes, persistent database files or dump artifacts.
target=$(docker run --detach --rm --pull=never --network none --tmpfs /var/lib/postgresql/data \
  -e POSTGRES_DB="$target_db" -e POSTGRES_PASSWORD=ci_ephemeral_only_not_for_production "$image")
[[ "$target" =~ ^[0-9a-f]{64}$ && "$target" != "$PG_CONTAINER" ]]
trap 'docker stop --time 5 "$target" >/dev/null' EXIT
for attempt in {1..30}; do
  if docker exec "$target" pg_isready -q -h 127.0.0.1 -U postgres -d "$target_db"; then break; fi
  if (( attempt == 30 )); then echo 'Isolated PostgreSQL did not start.' >&2; exit 1; fi
  sleep 1
done
target_id=$(read_sql "$target" "$target_db" -c "$identity")
[[ "$source_id" =~ ^[0-9]+$ && "$target_id" =~ ^[0-9]+$ && "$source_id" != "$target_id" ]]
[[ "$(read_sql "$target" "$target_db" -c "SELECT to_regclass('public.emploidirect_state') IS NULL")" == t ]]
if read_sql "$target" "$target_db" < "$proof" >/dev/null 2>&1; then
  echo 'An empty target must not pass verification.' >&2
  exit 1
fi

docker exec -e PGOPTIONS='-c default_transaction_read_only=on' "$PG_CONTAINER" \
  pg_dump -h /var/run/postgresql -U postgres -d "$source_db" --format=custom --table=public.emploidirect_state |
  docker exec -i "$target" pg_restore -h /var/run/postgresql -U postgres -d "$target_db" \
    --single-transaction --exit-on-error --no-owner --no-privileges

read_sql "$target" "$target_db" < "$proof"
restored=$(fingerprint "$target" "$target_db")
after=$(fingerprint "$PG_CONTAINER" "$source_db")
if [[ "$restored" != "$before" || "$after" != "$before" ]]; then
  echo 'Restored state mismatch or source changed.' >&2
  exit 1
fi
echo 'PASS: empty target rejected, distinct offline cluster restored, full row identical, source unchanged.'
