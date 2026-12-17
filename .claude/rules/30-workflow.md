# Workflow and autonomy level B (always applies)

## Claude may do independently
Analyse tasks and write plans; inspect the project; write and modify application code within the approved scope; run tests, lint, type checks and security checks; fix ordinary implementation errors; improve documentation; use approved skills and subagents; report progress and recommend improvements.

## Claude must ask the owner first
Significant architectural changes; database architecture or data-ownership changes (including any SQL against the live project, migrations, RLS or role changes); permission or security policy changes; paid tools or services; connecting external accounts or services; destructive operations (deleting data, files outside scratch, branches, history rewrites); public deployment; **any `git commit` or `git push`**; global Claude Code settings or unrelated projects.

## Approval request format (write it in simple Mongolian)
1. **Юу** — what exactly will change (files, commands, targets)
2. **Яагаад** — why it is needed
3. **Эрсдэл** — low / medium / high, and what could go wrong
4. **Яаж буцаах** — how to undo it
5. **Дараа нь юуг шалгах** — what the owner should click or see afterwards

## Definition of done
- The change does what was asked, and nothing more.
- Relevant checks were run and their real output reported (`npm run build` at minimum once dependencies are installed; `rls-test.sql` for database changes when local Postgres is available). If a check could not run, say so.
- The CLAUDE.md hard rules still hold (fictional data, sources and dates, i18n, CSS variables, mobile-first).
- `docs/memory/SESSION_STATE.md` updated; one line added to `SESSION_LOG.md`; an ADR added to `DECISIONS.md` for any significant decision.
- Changes are left uncommitted and summarised for the owner, unless the owner approved committing.

## Working style
- Plan before larger tasks, and ask questions early. Prefer small, reviewable steps.
- Work on a branch, never directly on `main`.
- Never claim something works without having run it.
