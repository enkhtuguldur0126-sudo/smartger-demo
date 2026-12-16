# Claude Code Capability Roadmap — Smartger

| Stage | Scope | Status |
|---|---|---|
| 1 | Audit + capability architecture | **Done, awaiting approval** |
| 2 | CLAUDE.md, project rules, skills, subagents, memory files | Blocked on decisions D2–D5 |
| 3 | Hooks, permissions, MCP integrations, environment setup | After Stage 2 is reviewed |

---

## Decisions needed before Stage 2

| ID | Question | Recommendation |
|---|---|---|
| **D1** | Which repository is the home for Claude capability work? | ✅ **Decided 2026-12-16: `smartger-demo`.** Attached with push access. |
| **D2** | Language policy | Plain-language Mongolian for summaries and instructions aimed at you. English for code, commits, rules and technical docs. |
| **D3** | Fix the outdated "front-end only, no DB/auth/AI" rule in `CLAUDE.md` and `BRIEF.md` | Update it to describe the real Supabase backend, and keep all product/ethics rules unchanged. |
| **D5** | Unused connectors with paid actions (Vercel, ElevenLabs, Slack, Higgsfield) | Deny them in the project settings (Stage 3). Also consider disconnecting them in claude.ai. |
| **D4** | Supabase connector posture | Read-only tools allowed. `execute_sql` / `apply_migration` require your confirmation. Billing and destructive tools denied. If claude.ai offers project scoping or read-only mode for the connector, enable it. |

## Stage 1 — Audit & architecture ✅

- [x] Inspect CLAUDE.md and memory, skills and commands, subagents, MCP, hooks, tools, compaction
- [x] `docs/CLAUDE_CAPABILITY_AUDIT.md`
- [x] `docs/CLAUDE_CAPABILITY_ARCHITECTURE.md`
- [x] `docs/CLAUDE_CAPABILITY_ROADMAP.md`
- Committed to branch `claude/capability-stage1` in `smartger-demo` (per D1). Not merged.

## Stage 2 — Instructions, rules, skills, subagents (no hooks/MCP yet)

**Work items**

1. **Memory skeleton:** `docs/memory/{DECISIONS,SESSION_STATE,SESSION_LOG,GLOSSARY}.md`. Record ADR-001 "Claude capability architecture".
2. **CLAUDE.md rewrite**, kept to about 150 lines as an index. It keeps all existing product rules, fixes the drift (D3), and applies the language policy (D2).
3. **`.claude/rules/`:** governance, architecture, conventions, workflow (with the Definition of Done), database, ai-llm, communication.
4. **Eight skills** in `.claude/skills/`, authored with `skill-creator`. Each gets 2–3 trigger test prompts.
5. **Seven subagents** in `.claude/agents/`, each with an explicit `tools:` allowlist as specified in the architecture doc.
6. **Quality-gate proposal** (a plan only, installed in Stage 3): eslint + prettier config, a `vitest` smoke test, `npm run lint/test/build` scripts. All free. These are dev dependencies.

**Acceptance criteria**

- Every new file is in the approved repo. No global or `~/.claude` changes. No application code changed.
- `CLAUDE.md` loads without errors, and the `@imports` resolve.
- Each skill triggers on its test prompts and does not trigger on unrelated prompts.
- Each agent's tool list matches the least-privilege table. The reviewer and security agents have no Edit/Write tools.
- No secrets appear in any file (a grep check for key patterns is run before commit).
- Changes go on a branch and are reviewed by you before merge.

## Stage 3 — Hooks, permissions, MCP, environment

**Work items (in this order, lowest risk first)**

1. `.claude/settings.json` permissions: the deny / ask / minimal allow lists.
2. Guard hooks: `guard-bash`, `guard-mcp`, `guard-files`. Each one gets a **test script** that feeds sample JSON and asserts the block/allow outcome.
3. Memory hooks: `session-start`, `pre-compact`, `session-summary`.
4. Convenience hooks: `format-changed`, then `test-related` once tests exist.
5. **Local PostgreSQL:** a cloud environment setup script (shown to you for approval) that starts or installs Postgres and loads stub + schema + seed. Verify by running `rls-test.sql` green.
6. **GitHub:** attach the repo with push access via `add_repo`. A GitHub MCP server is optional and only added if needed (read-only toolsets, token as a network secret).
7. **Supabase connector:** apply the D4 restrictions and verify with dry calls (a denied tool is refused, a read tool works).
8. Optional, free: install `gitleaks` and `semgrep` in the setup script for the security-review skill.

**Acceptance criteria**

- Guard test suite passes: every deny-list sample is blocked, and normal commands (`git status`, `npm run build`) pass.
- Hooks finish in under 15 s. Convenience hooks never block a turn.
- After a forced `/compact`, the next turn shows `SESSION_STATE` was re-injected.
- Local `rls-test.sql` passes. No production database is touched by agents.
- No paid service is activated, and no credential appears in the repo, chat or logs.

## Risks

| Risk | Mitigation |
|---|---|
| Rules bloat the context | CLAUDE.md as index; details in on-demand skills |
| Over-blocking guards slow work | Narrow patterns, test suite, "ask" instead of "deny" where reversible |
| Non-programmer owner can't review hook code | Each hook explained in plain Mongolian in its PR. Hooks stay short. |
| Container is ephemeral | Everything committed. Tools come from the setup script. |
| Prompt injection via fetched docs or MCP output | Deterministic guards don't trust model judgement. Untrusted-content rule in every agent. |
