# Claude Code Capability Audit — Smartger

- **Stage:** 1 of 3 (audit only, nothing configured)
- **Autonomy level:** B, semi-autonomous AI developer (decided 2026-12-16)
- **Re-verified:** 2026-12-16, later in the session (connectors re-listed; no `.claude/`, `.mcp.json`, user agents or settings exist; Postgres still stopped)
- **Date:** 2026-12-16
- **Method:** Every item below was checked in the live session (shell commands, config files, MCP and connector listings). Anything marked *not verified* was not tested.
- **Scope:** Claude Code's own working environment. This is not about the Smartger AI Continuous Learning System application.

---

## 0. Most important findings

| # | Finding | Impact |
|---|---|---|
| F1 | **No Smartger "learning project" codebase exists in this session or on the account.** The session started in an empty `/home/user` with no repository attached. The only Smartger repo the account can reach is `enkhtuguldur0126-sudo/smartger-demo` (public). I first cloned it read-only to audit it. On 2026-12-16 you chose it as the home repo (D1), and it is now attached with push access. | Stage 2 files need a confirmed home repository with push access. |
| F2 | **The cloud container is ephemeral.** Anything in `~/.claude/` (user-level CLAUDE.md, user skills, agents, memory) disappears when the session ends. | All durable capability must live **inside the project repository** (`CLAUDE.md`, `.claude/`, `.mcp.json`) or in the cloud environment's setup script. |
| F3 | **The project CLAUDE.md no longer matches the code.** It says "front-end only, no server, database, auth or AI". The repo has a Supabase schema, RLS policies, signup and admin roles, migrations, an RLS test suite, a backup workflow, and `@supabase/supabase-js`. | Claude follows outdated rules. This has to be fixed before new rules are added on top. |
| F4 | **The Supabase MCP connector is connected with broad write and billing-capable tools** (`execute_sql`, `apply_migration`, `create_project`, `pause_project`, `deploy_edge_function`, `create_edge_function_secret`, branch delete/merge/reset). Nothing restricts them at project level. | Highest-risk integration. Restrict it before any agent work touches the database. |
| F6 | **Unrelated connectors with paid or outward-facing actions are loaded:** Vercel (`buy_domain`, `buy_credits`), ElevenLabs (credit-spending generation, outbound phone calls), Slack (send messages). They are account-level, so they load into every session. | Deny them at project level (Stage 3), or disconnect them in claude.ai if they are not used. |
| F5 | **There are no automated quality gates in the repo**: no lint config, no formatter config, no unit tests, no type checking (plain JSX), no `test` script. The only test is `supabase/test/rls-test.sql`, and it needs a running Postgres. | Hooks that "run relevant tests" have almost nothing to run yet. |

---

## 1. CLAUDE.md instructions and project memory

| Item | Status | Evidence |
|---|---|---|
| User-level `~/.claude/CLAUDE.md` | **Absent** | `ls` reports no such file |
| Project `CLAUDE.md` (smartger-demo) | **Present**, 2.6 KB, Mongolian | Read in full |
| `CLAUDE.md` content | User is a non-programmer. Write in simple Mongolian. Plan and ask before big changes. Hard rules: fictional data only, sources and dates on every number, no AI price prediction, i18n in JSON, colours only through CSS variables, mobile-first, justify any new library. Must read `docs/BRIEF.md` first. | |
| `.claude/rules/`, `CLAUDE.local.md`, `@imports` | **Absent** | |
| Auto-memory / project memory files | **Absent.** `~/.claude/projects/-home-user/` holds only this session's transcript and a tip-state file. | |
| `docs/BRIEF.md` | Present (105 lines). Its source of truth is said to be Claude Docs. It also says "no DB/auth/AI" (same drift as F3). | |
| Env flag `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1` | Set. CLAUDE.md files in extra directories load. Extra directory: `/mnt/user-data` (empty `uploads/`, `outputs/`, `working/`). | |

**Gap:** There is no engineering-level guidance anywhere: no architecture map, commands, conventions, definition of done, security rules, or decision log. There is also no durable memory between sessions.

## 2. Skills and custom commands

| Source | Skills found | Relevant to Smartger engineering? |
|---|---|---|
| Built-in (Claude Code) | `code-review`, `security-review`, `simplify`, `init`, `update-config`, `fewer-permission-prompts`, `session-start-hook`, `loop`, `run`, `claude-api`, `dataviz`, `plugin-authoring`, `keybindings-help` | **Yes:** code-review, security-review, simplify, run, claude-api |
| Anthropic skills (synced) | docs, docx, pdf, pptx, xlsx, deep-research, skill-creator, google-workspace, import-memory, morning, artifact-emulator, browser/computer-use, widget builders | deep-research and skill-creator are useful. The rest are general-purpose. |
| Account plugin | `book-board` (Mongolian business/life advisory board, from "My Uploads") | Not an engineering tool. Unrelated. |
| Figma MCP skills | ~18 figma-* skills | Only if design-to-code work starts |
| Project skills (`.claude/skills/`) | **None** | — |
| Custom slash commands (`.claude/commands/`) | **None** | — |

**Gap:** There are no Smartger-specific skills: architecture, backend, database, AI research, security, testing, review, or docs.

## 3. Subagents

| Type | Found |
|---|---|
| Built-in | `general-purpose`, `claude` (catch-all), `Explore` (read-only search), `Plan` (read-only architect), `claude-code-guide`, `web-fetch`, `statusline-setup` |
| Custom (`.claude/agents/`, `~/.claude/agents/`) | **None** |
| Spawn depth | `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=1`. Subagents cannot spawn their own subagents. |

**Gap:** There are no role-specialised agents, no per-agent tool restrictions, and no independent reviewer.

## 4. MCP connections and tools

| Server / connector | State | Notes |
|---|---|---|
| **Supabase** | Connected, loaded | ~40 tools: read (`list_tables`, `get_advisors`, `query_logs`, `search_docs`) **and** write/billing (`execute_sql`, `apply_migration`, `create_project`, `pause_project`, `restore_project`, `deploy_edge_function`, `create_edge_function_secret`, branch create/merge/reset/delete). **No project scoping or read-only mode verified.** |
| **Figma** | Connected, loaded | Not needed for current work |
| claude-artifacts, Claude_Docs | Loaded | Publishing pages and docs |
| claude-code-remote | Loaded | Cloud env/session/repo management (`add_repo`, `update_environment`, scheduled tasks, and so on) |
| GitHub MCP server | **Not configured** | GitHub access goes through the session git proxy plus `add_repo` |
| Local Postgres MCP | **Not configured** | |
| Docs/research MCP (e.g. Context7) | **Not configured** | `web-fetch` agent, `WebSearch` and Supabase `search_docs` are available |
| **Vercel** | Connected (re-verified) | 200+ tools, including **billing and paid actions** (`buy_domain`, `buy_credits`, `create_or_transfer_domain`, `upsert_ai_gateway_budget`), deployments/rollbacks, env vars, firewall, DNS. Smartger deploys to GitHub Pages, so it is **not needed**. |
| **ElevenLabs** | Connected (re-verified). A second entry, "Elevenlabs MCP", is installed but not connected. | Voice-agent tools. Generations **spend credits**. `agents_outbound_call` / `submit_batch_call` place phone calls. **Not needed.** |
| **Slack** | Connected (re-verified) | Can send messages, create channels and canvases. **Not needed** for engineering. Outward-facing. |
| **Higgsfield AI** | Connected (re-verified) | Read-only (balance, workspaces, models). Not needed. |
| Not connected: Gmail, Calendar, Drive, Docs, Sheets, Slides | Installed but not connected | Not needed |
| Project `.mcp.json` | **Absent** | |

> **Connector sprawl (F6):** Account-level connectors load into every session regardless of project. Six are loaded, and only Supabase is relevant. Vercel and ElevenLabs expose **paid** actions. This conflicts with the "no paid tools or services" rule and widens the prompt-injection blast radius (e.g. a malicious fetched page instructing a Slack post or Vercel purchase).

**GitHub specifics (verified):**
- `gh` 2.89 is installed, but `gh auth status` reports **GH_TOKEN invalid**.
- `smartger-demo` is now attached via `add_repo` with `access: push` (push goes through the session git proxy; `gh` API auth is still invalid).
- Commits are signed by the harness (`commit.gpgsign=true`, ssh format).

## 5. Hooks and automation

| Hook | Source | What it does |
|---|---|---|
| `SessionStart` → `session-start-setup-script-failure.sh` | Managed (`launcher-settings.json`) | Warns if the environment setup script failed |
| `Stop` → `stop-hook-git-check.sh` | Managed | Checks for uncommitted or unpushed git work at the end of a turn |
| `user-prompt-submit-reply-reminder.py` | Present on disk, **not registered** in settings | Inactive |
| `rm-guard` | Harness state directory | Harness-level `rm` protection (internal, not configurable here) |
| Project hooks (`.claude/settings.json`) | **None** | |
| Formatter, test, security-guard, PreCompact or session-summary hooks | **None** | |
| Scheduled tasks | None created | |

`launcher-settings.json` is **edit-denied** (managed). Project hooks must go in the repo's `.claude/settings.json`.

## 6. Permissions and governance controls (current)

- Auto mode with Anthropic defaults, plus rules that allow well-known package installs and treat outside text as data.
- The deny list protects only harness internals (`~/.claude/remote`, `/run/ccr`, launcher settings, managed hook scripts).
- **No project-level deny rules.** Nothing deterministic blocks `git push --force`, `DROP TABLE`, `curl | sh`, reading `.env`, or destructive Supabase MCP calls.
- Network is limited to an allowlist (GitHub, package registries, Google/AWS APIs and others). MCP servers are allowed. The cloud environment is `Default`, personal, has **no setup script**, and no network secrets.

## 7. Testing, linting, type-checking and security tools

**Installed on the machine (verified with `--version`):**

| Category | Available | Missing |
|---|---|---|
| JS/TS | node 22, npm, pnpm, yarn, bun, eslint 10, prettier 3.8, tsc 6 | vitest, jest (not global) |
| Python | python 3.13, uv, poetry, pip, ruff, black, mypy, pyright, pytest | — |
| Database | `psql` 16 client. PostgreSQL 16 cluster `main` exists, **stopped**. redis-server 7 (stopped). | `pg_ctl` not on PATH. Supabase CLI. CI uses Postgres **17**. |
| Containers | docker CLI 29 | **No Docker daemon** (no socket), so containerised Postgres is not possible here |
| Security | — | semgrep, bandit, gitleaks, trufflehog, trivy, shellcheck, pre-commit |
| Other | git, gh, jq, ripgrep, make, go, cargo/rustc | fd, shfmt |

**In the repo (smartger-demo):**
- `package.json` scripts: only `dev`, `build`, `preview`. No `lint`, `test` or `typecheck`.
- No `.eslintrc`, `.prettierrc`, `tsconfig`, or `.editorconfig`.
- `node_modules` not installed. The build has not been verified this session.
- Tests: `supabase/test/rls-test.sql` plus `supabase-stub.sql`, and `scripts/restore-test.sh`. They need a live Postgres. Not run this session.
- CI: `deploy.yml` (GitHub Pages) and `backup.yml` (daily encrypted pg_dump plus a restore test). Secrets are handled correctly via GitHub Secrets.
- `src/config/backend.json` holds the Supabase URL and **publishable** key. This is acceptable by design: it is public, and the file warns against adding service_role keys.

## 8. Context management and compaction

| Setting | Value |
|---|---|
| Auto-compaction threshold | `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=92` (compacts at 92% of the window) |
| Effort | `CLAUDE_EFFORT=medium` |
| MCP tool timeout | 60 s |
| Background tasks | enabled |
| PreCompact / post-compact recovery hook | **None** |
| Persistent working-state file | **None** |

**Risk:** After compaction, task state, decisions and open questions survive only in the auto-summary. Nothing writes them to disk, and the container itself is ephemeral.

## 8a. Debugging and code-review capabilities (verified)

| Capability | Status |
|---|---|
| Built-in `/code-review` skill (correctness bugs, levels low–max, `--fix`, `--comment`) | Available |
| Built-in `/security-review` skill (pending branch changes) | Available |
| Built-in `/simplify` (quality cleanups) | Available |
| `run` skill: launch the app and observe a change | Available. App not yet run this session (`node_modules` absent). |
| Headless Chromium + Playwright (pre-installed) for UI verification and screenshots | Available, not exercised |
| Independent reviewer subagent | **Absent.** Only general-purpose agents, which can edit. |
| Debugging toolchain: node inspector, pytest, psql | Present; Postgres server stopped |
| Repo-level test harness: unit, e2e, lint, typecheck | **Absent** (F5) |
| Error/log sources: Supabase `query_logs` and `get_advisors` via MCP | Available (read-only use allowed under D4) |

## 8b. Security and permission risks (consolidated)

| # | Risk | Likelihood | Impact | Current control | Proposed control |
|---|---|---|---|---|---|
| R1 | Agent runs write or destructive SQL on the **production** Supabase DB via MCP | Medium | **Critical** | None at project level | Deny destructive tools; `ask` for `execute_sql`/`apply_migration` (D4); guard hook |
| R2 | Paid action via Vercel (`buy_domain`, `buy_credits`), ElevenLabs (credits, outbound calls) or Supabase (`create_project`) | Low–Medium | High (money) | None | Project-level deny for Vercel, ElevenLabs, Slack, Higgsfield (D5); Supabase billing tools denied |
| R3 | Outward-facing message (Slack post, outbound call) triggered by prompt injection in fetched content | Low | High (reputation) | Auto-mode classifier only | Deny Slack/ElevenLabs (D5); untrusted-content rule |
| R4 | Secret leakage (reading `.env`, printing tokens, committing keys) | Low | High | Harness denies only its own internals | Deny rules + `guard-files` + `guard-bash` + pre-commit secret grep |
| R5 | Unreviewed commit/push to the remote (autonomy B requires approval) | Medium | Medium | Managed Stop hook *encourages* pushing | `ask` permission on `git commit` and `git push`; workflow rule states approval needed |
| R6 | Agent edits its own controls (`.claude/settings.json`, hooks) | Low | High | None | `guard-files` blocks; changes only by user-approved proposal |
| R7 | Outdated instructions cause wrong behaviour (F3) | High | Medium | — | D3 rewrite of the technical description |
| R8 | Lost context after compaction or container reset | High | Medium | Auto-summary only | Memory files + PreCompact/SessionStart hooks |
| R9 | Over-privileged subagents (no `tools:` means all tools, including MCP) | Medium | High | — | Explicit `tools:` allowlist per agent |
| R10 | Dependency supply-chain risk on new packages | Low | Medium | Auto-mode allows well-known installs | "Why + is it free" rule; lockfile review; optional `npm audit` in security skill |

**Note on the managed Stop hook:** it asks Claude to commit and push untracked work at the end of every turn. Under autonomy B, commit/push needs your approval, and **your instruction takes precedence over the hook**. Claude will report pending changes instead of pushing them. The hook cannot be edited (managed file).

## 8c. Recommended improvements for autonomy level B

Autonomy B means acting independently on analysis, code, tests, fixes and docs, while asking before architecture, database, security policy, paid, external, destructive, deploy, commit/push or global changes. To make that **safe and dependable**:

1. **Encode the approval boundary deterministically.** Make `git commit`, `git push`, `execute_sql`, `apply_migration` and deploy commands `ask`. Make paid and destructive tools `deny`. Allow only read-only commands. Then the boundary does not depend on Claude remembering a rule.
2. **Give Claude real feedback loops** so it can act independently: lint, format, unit tests, build, and a local Postgres with `rls-test.sql`. Without them, "fix ordinary errors" is guesswork.
3. **Add an independent reviewer** (read-only subagent) and require it before asking you to approve a commit.
4. **Durable memory** (decisions, session state, log) so work continues across sessions without re-explaining.
5. **A standard approval request format:** a short Mongolian summary of what will change, why, risk, and how to undo it. This lets you approve quickly and safely.
6. **Narrow the tool surface:** deny the unneeded connectors (D5), and keep Supabase read-only by default (D4).
7. **Self-protection:** Claude cannot change its own permissions or hooks without your approval.

## 9. Current limitations and missing capabilities

1. ~~No confirmed home for the work.~~ Resolved by D1: `smartger-demo`, with push access. There is still no separate "learning system" codebase (F1).
2. **No durable memory** between sessions (F2), and no decision log or session journal.
3. **Outdated project instructions** (F3). There is also a language mismatch: CLAUDE.md asks for simple Mongolian for a non-programmer, while this initiative is written in technical English.
4. **Unrestricted high-risk MCP** (Supabase) (F4).
5. **No quality gates** in the repo (F5). Security scanners are not installed.
6. **No local database runtime ready**: Postgres is stopped, the version differs from CI, and there is no Docker daemon.
7. **GitHub CLI is unauthenticated.** GitHub API work depends on `add_repo` push attachment.
8. **No custom skills, subagents, commands or project hooks.**
9. **No compaction recovery.**
10. **Single-level subagents.** Orchestration must be done by the main agent.

## 10. Not verified (deliberately, Stage 1 is read-only)

- Whether `npm install && npm run build` succeeds.
- Whether the local Postgres 16 cluster starts and runs `schema.sql` and `rls-test.sql`.
- Whether the Supabase MCP connector is scoped to one project or runs in read-only mode. No Supabase tool was called.
- Network reachability of `*.supabase.co` from the shell.
