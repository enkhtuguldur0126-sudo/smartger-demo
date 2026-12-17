# Session state

Overwritten (not appended) at the end of each work session and before context compaction. Read this first when starting work.

- **Updated:** 2026-12-17
- **Branch:** `claude/capability-stage1`
- **Current initiative:** Claude Code capability enhancement, Stage 2 (items P1–P4)

## Done
- Stage 1 audit, architecture, roadmap (`docs/CLAUDE_CAPABILITY_*.md`).
- P1: backend verified from the repo, in `docs/BACKEND.md`. Live inspection was not possible because the Supabase project is paused.
- P2: technical description updated in `CLAUDE.md` and `docs/BRIEF.md`.
- P3: this memory skeleton and ADR-001.
- P4: `.claude/rules/` created.
- Stage 1 doc update committed and pushed (`638d33c`).
- Checks: `npm ci` + `npm run build` succeeded (warnings: main chunk 547 kB > 500 kB; `rows.js` both static and dynamic import). Local RLS suite: 37/37 passed on PG 16.

## Waiting on the owner
- Decision on P5/P6: how many skills and subagents are really needed.

## Next
- Today's plan: (1) ✅ P1–P4 committed with owner approval; (2) project-level block of unneeded connectors (Stage 3 settings, needs approval); (3) ✅ build + RLS checks; (4) decide P5/P6 scope (proposal: 3 agents, 3 skills).

## Open questions / risks
- Live Supabase state is unverified while the project is paused.
- `docs/BRIEF.md` says its source of truth is a Claude Docs document; that document was not updated.
