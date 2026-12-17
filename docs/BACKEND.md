# Smartger demo — Backend reference

- **Verified:** 2026-12-17, from the repository only (`supabase/schema.sql`, `supabase/migrations/002-signup.sql`, `003-harden.sql`, `src/lib/*.js(x)`, `src/config/backend.json`).
- **Live inspection: not performed.** A read-only Supabase MCP `list_projects` call shows project `Smartger-demo` (ref `kdfeskiyoxblfwmacujy`, region ap-southeast-1, Postgres 17) with status **`INACTIVE` (paused)**. Inspecting tables, policies or advisors would require restoring it, which the owner has not authorised. **Whether the live database matches this document is unverified.**
- Keep this file in sync with `supabase/schema.sql`. If they disagree, the schema file plus applied migrations win, and this file must be corrected.

## 1. Architecture

```
Browser (React 19 + Vite 7, GitHub Pages)
  ├── src/data/*.json ........ fictional data, bundled (fallback, always available)
  └── @supabase/supabase-js (lazy-loaded, anon/publishable key only)
        └── Supabase project "Smartger-demo"
              ├── Postgres: public schema, RLS on every table
              ├── Auth: email + password sign-up / sign-in / reset
              └── Storage: bucket "progress-photos" (public read)
```

- No custom server. All authorisation is enforced by **Postgres RLS policies, triggers and grants**, not by front-end code.
- `src/lib/data.js → loadData()` reads only rows with `review_status = 'published'` from every table. On any error or an empty `projects` table, it **falls back to the bundled JSON**, and `db.source` stays `'json'`. While the project is paused the public site therefore shows JSON data, and sign-in, workspace and admin pages do not work.
- Client config: `src/config/backend.json` (`url`, publishable `anonKey`, `photoBucket`), overridable with `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`. The publishable key is public by design. **service_role / secret keys must never appear in the repo.**

## 2. Roles

| Role | How assigned | Can do |
|---|---|---|
| anon (visitor) | not signed in | `SELECT` published rows only. No writes (writes revoked from `anon`). |
| company | default role for every new sign-up (`profiles.role = 'company'`) | Read published rows plus own company's rows. Insert or update own company's rows; every company write is forced to `review_status = 'pending'`. Cannot publish, delete, create companies, or write `snapshots`/`benchmarks`. **A new account has `company_id = null`, so it can change nothing until an admin links it.** |
| admin | set manually in `profiles.role` | Read, write, publish and delete everything; manage profiles; `admin_delete_user()` |

Helper functions (`security definer`, `search_path = public`): `is_admin()`, `my_company()`.

## 3. Tables (public schema)

| Table | Purpose | Ownership key |
|---|---|---|
| `profiles` | user ↔ role ↔ company. Also `email`, `requested_company`, `phone` from sign-up metadata. | `id = auth.users.id` |
| `companies` | developer companies (`verified`, `data` jsonb) | `company_id` (generated = `id`) |
| `projects` | housing projects (status, coordinates, `data` jsonb with sourced figures) | `company_id` |
| `phases`, `blocks`, `unit_types` | hierarchy Project → Phase → Block → Unit type | `company_id` copied from parent by trigger |
| `progress` | dated progress records and photos | via project |
| `claims` | sourced statements | via project |
| `prices` | price records | via project |
| `snapshots` | immutable promise snapshots (admin-only write) | via project |
| `benchmarks` | reference prices (admin-only write) | — |
| `audit_log` | append-only change history | — |

Common columns on content tables: `is_fictional`, `review_status` (`pending`/`published`/`rejected`), `reviewed_by/at`, `created_by/at`, `updated_by/at`.

**Data-governance constraint:** `sourced_ok(jsonb)` requires every figure to be `{value, source, date}` or `{status: "not_found" | "not_published"}`. It is enforced on `projects.data` (`totalArea`, `greenArea`, `totalUnits`) by constraint `projects_sourced`. Separately, `unit_types` has constraint `unit_price_sourced`: a numeric `data.price` requires non-null `priceSource` and `priceDate`.

## 4. Triggers

| Trigger function | On | Effect |
|---|---|---|
| `before_write()` | insert/update, all content tables | stamps `created_by`, `updated_by`, `updated_at`. For non-admin writes it forces `review_status = 'pending'` and clears the review fields. For admin publish it stamps `reviewed_by/at`. |
| `fill_company_id()` | child tables | copies `company_id` from the parent row, so RLS cannot be spoofed by the client |
| `write_audit()` | insert/update/delete, all content tables | appends old/new row and actor to `audit_log` |
| `handle_new_user()` | insert on `auth.users` | creates the `profiles` row (role `company`, no company) |

Migration 003 revokes `EXECUTE` on all trigger functions from `public`, `anon` and `authenticated` (Supabase advisor hardening).

## 5. RLS policies (summary)

- Content tables: `read_rows` (published OR admin OR own company); `insert_rows`/`update_rows` (admin OR own company; admin only for `snapshots`, `benchmarks`, and inserts into `companies`); `delete_rows` (admin only).
- `profiles`: read own or admin; update admin only. There is no insert policy; rows are created only by the trigger.
- `audit_log`: read admin only. `INSERT`/`UPDATE`/`DELETE`/`TRUNCATE` revoked from everyone; written only by the trigger.
- Storage `progress-photos`: insert by authenticated users into their own `<company_id>/` folder (or admin); delete admin only; bucket is public-read.

## 6. Functions callable by clients

- `admin_delete_user(target uuid)`: admin only, cannot delete self, writes an audit entry, deletes from `auth.users`. `EXECUTE` granted to `authenticated` only.

## 7. Tests and operations

- `supabase/test/supabase-stub.sql` + `rls-test.sql`: local RLS test suite. **Last run 2026-12-17: 37/37 passed** (local PostgreSQL 16, throwaway database; load order: stub → `schema.sql` → `seed.sql` → `rls-test.sql`). Production runs Postgres 17, so a run on 17 is still pending.
- `.github/workflows/backup.yml`: daily `pg_dump` of the public schema plus progress photos, encrypted with GPG, kept 30 days, followed by a restore test into Postgres 17. Secrets come from GitHub Secrets only.
- Schema changes: add a numbered file in `supabase/migrations/`, mirror it in `schema.sql`, and have the owner apply it. Never run SQL against the live project without explicit approval (decision D4).

## 8. Observations to review (not changed; for later decision)

1. `profiles` stores **email and phone** (personal data). They are readable only by the user and admins, but this matters for data-governance and backup handling.
2. The `progress-photos` bucket is **public-read**. Anyone with a path can view uploaded photos, including unpublished ones.
3. Local Postgres here is 16; production and CI are 17.
4. The live database state (applied migrations, advisors) is unverified while the project is paused.
