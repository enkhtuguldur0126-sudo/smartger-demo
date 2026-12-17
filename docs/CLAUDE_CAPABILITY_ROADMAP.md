# Claude Code Capability Roadmap — Smartger

| Stage | Scope | Status |
|---|---|---|
| 1 | Audit + capability architecture (updated for autonomy B) | **Done, awaiting approval** |
| 2 | CLAUDE.md, project rules, skills, subagents, memory files | **P1–P4 done (uncommitted, awaiting review).** P5/P6 (subagents, skills) deferred: scope to be decided with the owner. |
| 3 | Hooks, permissions, MCP integrations, environment setup | After Stage 2 is reviewed |

**Autonomy level:** B, semi-autonomous AI developer (decided 2026-12-16). See architecture §2a.

---

## Decisions (all approved 2026-12-16)

| ID | Decision | Binding clarifications from the user |
|---|---|---|
| **D1** | Home repo: `smartger-demo` | Attached with push access. Commit and push still need approval. |
| **D2** | Language | Simple Mongolian for reports and communication with the user. English for code and technical documentation. |
| **D3** | Update the outdated "front-end only" technical restriction in `CLAUDE.md` and `BRIEF.md` | Change **only** that technical description. Preserve the mission, product requirements, principles, ethics, data-governance and security rules. Weaken nothing. **Verify the real Supabase backend first** (read the repo schema and migrations, then read-only Supabase MCP inspection). |
| **D4** | Supabase posture | Read-only inspection allowed. SQL execution, schema changes, migrations and any data modification need explicit user confirmation. Paid and destructive actions blocked. |
| **D5** | Block Vercel, ElevenLabs, Slack and Higgsfield | **In this project only** (project `.claude/settings.json`). No change to the account or global settings. |

## Stage 1 — Audit & architecture ✅

- [x] Inspect CLAUDE.md and memory, skills and commands, subagents, MCP, hooks, tools, compaction
- [x] `docs/CLAUDE_CAPABILITY_AUDIT.md`
- [x] `docs/CLAUDE_CAPABILITY_ARCHITECTURE.md`
- [x] `docs/CLAUDE_CAPABILITY_ROADMAP.md`
- First version committed to branch `claude/capability-stage1` (per D1). Not merged.
- Autonomy-B update (audit §8a–8c, architecture §2a, this plan) is **uncommitted**, waiting for approval.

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


## Prioritized implementation plan

Complexity: S = under 1 h, M = 1–3 h, L = more than 3 h of agent work. **Cost:** every item uses only free, open-source tools already on the machine or free npm/apt packages. No paid service is involved.

| P | Item | Stage | Complexity | Depends on | Cost | Main risk | Mitigation |
|---|---|---|---|---|---|---|---|
| 1 | Verify the real Supabase backend (repo schema, migrations, RLS; read-only MCP `list_tables`, `get_advisors`) | 2 | S | D3, D4 | Free | Repo and live DB differ | Document both and flag differences; no writes |
| 2 | Update the technical description in `CLAUDE.md` and `BRIEF.md` (D3) | 2 | S | P1 | Free | Accidentally weakening a rule | Line-by-line diff check: every existing rule is still present |
| 3 | Memory skeleton (`docs/memory/*`) + ADR-001 | 2 | S | — | Free | Memory bloat | Size limits, trimming rule |
| 4 | `.claude/rules/*` (governance, workflow and approval format for autonomy B, conventions, database, AI, communication) | 2 | M | P2 | Free | Context bloat or conflicting rules | CLAUDE.md as index; one topic per file |
| 5 | Seven subagents with least-privilege `tools:` | 2 | M | P4 | Free | Over-privilege | Reviewer and security agents read-only; checklist audit |
| 6 | Eight skills (via `skill-creator`) with trigger tests | 2 | L | P4 | Free | Skills trigger wrongly | 2–3 positive and negative prompts each |
| 7 | Project `settings.json`: deny/ask/allow, including D4, D5 and the autonomy-B mapping | 3 | M | Stage 2 approved | Free | Over-blocking | Ask instead of deny where reversible; test list |
| 8 | Guard hooks (`guard-bash`, `guard-mcp`, `guard-files`) + test suite | 3 | L | P7 | Free | Bypass by obfuscation; false positives | A second layer beside the permissions; sample-based tests |
| 9 | Memory hooks (`session-start`, `pre-compact`, `session-summary`) | 3 | M | P3 | Free | Hook failure blocks a session | Fail open; under 15 s |
| 10 | Quality gates: eslint + prettier config, vitest smoke tests, npm scripts | 3 | M | Approval for devDependencies | Free (OSS) | New dependencies | Pinned versions; "why + free" note |
| 11 | Local Postgres (setup script) + `rls-test.sql` green | 3 | M | Approval of environment change | Free | Version gap with CI (16 vs 17) | Install 17 from the PGDG apt repo, or document the gap |
| 12 | Format and related-test hooks | 3 | S | P10 | Free | Latency | Changed file only; async |
| 13 | Optional: gitleaks / semgrep in setup script | 3 | S | P11 | Free (OSS editions) | Noise | Run inside the security skill only |
| 14 | GitHub: keep the session proxy; GitHub MCP only if needed | 3 | S | — | Free | Token exposure | No PAT unless needed; network secret, read-only toolsets |

**Critical path:** P1 → P2 → P4 → P5/P6 → (approval) → P7 → P8 → P9–P12.
**Estimated total:** Stage 2 ≈ 1 working session; Stage 3 ≈ 1–2 sessions, including your approvals.

## Risks

| Risk | Mitigation |
|---|---|
| Rules bloat the context | CLAUDE.md as index; details in on-demand skills |
| Over-blocking guards slow work | Narrow patterns, test suite, "ask" instead of "deny" where reversible |
| Non-programmer owner can't review hook code | Each hook explained in plain Mongolian in its PR. Hooks stay short. |
| Container is ephemeral | Everything committed. Tools come from the setup script. |
| Prompt injection via fetched docs or MCP output | Deterministic guards don't trust model judgement. Untrusted-content rule in every agent. |
