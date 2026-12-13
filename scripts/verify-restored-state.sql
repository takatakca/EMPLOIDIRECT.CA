-- Run with psql -X -v ON_ERROR_STOP=1 on the isolated, restored database.
-- No application startup, initialization, row output or business identifiers.
\set ON_ERROR_STOP on
BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL search_path = pg_catalog;
SET LOCAL statement_timeout = '30s';
SET LOCAL lock_timeout = '3s';

DO $verify$
DECLARE
  state_table constant regclass := 'public.emploidirect_state'::regclass;
BEGIN
  IF row_security_active(state_table) OR NOT EXISTS (
    SELECT FROM pg_class
    WHERE oid = state_table AND relkind = 'r' AND relpersistence = 'p'
  ) THEN
    RAISE EXCEPTION 'A complete, persistent state table is required';
  END IF;

  IF NOT EXISTS (
    SELECT FROM pg_attribute
    WHERE attrelid = state_table AND attnum > 0 AND NOT attisdropped
    HAVING bool_and(attnotnull) AND
      array_agg(attname || ':' || format_type(atttypid, atttypmod) ORDER BY attnum) =
        ARRAY['singleton_id:smallint', 'data:jsonb', 'updated_at:timestamp with time zone']
  ) OR NOT EXISTS (
    SELECT FROM pg_attrdef d JOIN pg_attribute a ON a.attrelid = d.adrelid AND a.attnum = d.adnum
    WHERE d.adrelid = state_table AND a.attname = 'updated_at' AND pg_get_expr(d.adbin, d.adrelid) = 'now()'
  ) OR NOT EXISTS (
    SELECT FROM pg_constraint
    WHERE conrelid = state_table AND contype = 'p' AND convalidated
      AND pg_get_constraintdef(oid) = 'PRIMARY KEY (singleton_id)'
  ) OR NOT EXISTS (
    SELECT FROM pg_constraint
    WHERE conrelid = state_table AND contype = 'c' AND convalidated
      AND pg_get_constraintdef(oid) = 'CHECK ((singleton_id = 1))'
  ) THEN
    RAISE EXCEPTION 'Unexpected state columns or singleton constraints';
  END IF;

  IF NOT EXISTS (
    SELECT FROM public.emploidirect_state
    HAVING count(*) = 1 AND count(*) FILTER (WHERE
      singleton_id = 1 AND data->'version' = '1'::jsonb
      AND jsonb_typeof(data->'users') = 'array'
      AND jsonb_typeof(data->'sessions') = 'array'
      AND jsonb_typeof(data->'jobs') = 'array'
      AND jsonb_typeof(data->'applications') = 'array'
      AND (NOT (data ? 'employerApprovals') OR jsonb_typeof(data->'employerApprovals') = 'array')
    ) = 1
  ) THEN
    RAISE EXCEPTION 'Expected exactly one valid v1 state row';
  END IF;
END;
$verify$;
COMMIT;
SELECT 'PASS: restored table, singleton constraints and v1 collections verified.' AS result;
