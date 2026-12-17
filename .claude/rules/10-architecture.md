# Architecture (always applies)

- Verified backend reference: `docs/BACKEND.md`. Product brief: `docs/BRIEF.md`.
- Stack: React 19 + Vite 7 static site (GitHub Pages) + one Supabase project (Postgres with RLS, Auth, Storage). No custom server.
- Authorisation lives in the database (RLS, triggers, grants). Front-end checks are UX only, never security.
- Data flow: the site reads only `review_status = 'published'` rows; on any failure it falls back to bundled fictional JSON (`src/data/`). Keep that fallback working.
- Company writes always become `pending`; only admins publish. Preserve this review workflow.
- Layout: `src/pages/` pages, `src/components/` reusable UI, `src/lib/` data/auth/i18n/routing, `src/data/` fictional JSON, `src/i18n/` mn/en/zh text, `src/styles/` CSS variables, `supabase/` schema, migrations and tests.
- **Significant architecture changes need owner approval** (see `30-workflow.md`). Examples: a new service or backend, a new data store, changing roles or ownership rules, replacing a framework, changing hosting.
