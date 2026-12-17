---
paths:
  - "supabase/**"
  - "src/lib/backend.js"
  - "src/lib/auth.jsx"
  - "src/lib/workspace.js"
  - "src/lib/data.js"
  - "src/lib/rows.js"
  - "docs/BACKEND.md"
---

# Database rules (Supabase / Postgres)

- **Every table has RLS enabled and explicit policies.** A new table without RLS is a blocker.
- Schema changes: create `supabase/migrations/NNN-description.sql` (idempotent: `if not exists`, `create or replace`, `drop … if exists`) **and** mirror the change in `supabase/schema.sql`. The owner applies migrations; Claude never applies them to the live project without explicit confirmation.
- Keep these invariants: non-admin writes become `pending`; `company_id` on child rows comes from the parent trigger; `audit_log` is append-only; `snapshots`/`benchmarks` are admin-write only; new sign-ups have no company until an admin links them.
- `security definer` functions must `set search_path = public` and have `EXECUTE` revoked from roles that should not call them.
- Sourced-data constraints (`sourced_ok`, `unit_price_sourced`) must not be weakened.
- Extend `supabase/test/rls-test.sql` for any policy change: one allowed and one denied case per role (anon, company, other company, admin).
- Never run destructive SQL (`drop`, `truncate`, `delete` without `where`) except against a local throwaway database.
- Personal data in `profiles` (email, phone) must not be exposed by new policies, views or functions.
- Keep `docs/BACKEND.md` in sync with the schema.
