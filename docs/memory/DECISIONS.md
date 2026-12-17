# Decision log (ADR)

Append-only. Newest last. Format: context → decision → consequences. Never edit an accepted decision. Supersede it with a new one.

---

## ADR-001 — Claude Code capability architecture and governance

- **Date:** 2026-12-16 / 2026-12-17
- **Status:** Accepted (Stage 1 approved; Stage 2 items P1–P4 in progress)
- **Deciders:** Project owner (Enkhtuguldur), with Claude Code as proposer

### Context
Claude Code works on Smartger in ephemeral cloud containers. There was no durable memory, no project rules, no quality gates, and several connected integrations with paid or outward-facing actions. Full audit: `docs/CLAUDE_CAPABILITY_AUDIT.md`.

### Decision
1. **D1 Home repo:** `smartger-demo` holds all Claude configuration (`CLAUDE.md`, `.claude/`, `docs/memory/`).
2. **D2 Language:** simple Mongolian for reports and communication with the owner; English for code and technical documentation.
3. **D3 Technical description:** replace the outdated "front-end only" statement with the verified Supabase backend (`docs/BACKEND.md`). Preserve every product, ethics, data-governance and security rule.
4. **D4 Supabase:** read-only inspection allowed. SQL execution, schema changes, migrations and data modification require explicit owner confirmation. Paid and destructive actions are blocked. The paused project must not be restored or unpaused without approval.
5. **D5 Integrations:** Vercel, ElevenLabs, Slack and Higgsfield are blocked in this project only.
6. **Autonomy level B (semi-autonomous):** see `.claude/rules/30-workflow.md` for what Claude does alone and what needs approval.
7. **Staged rollout:** Stage 1 audit → Stage 2 rules/memory (then skills and agents, scope to be decided) → Stage 3 hooks, permissions, MCP.

### Consequences
- Rules are prose until Stage 3 adds deterministic enforcement (permissions and hooks). Until then they depend on Claude following them.
- Every commit and push needs owner approval, even when an automated hook asks for one.
- Skills and subagents (P5, P6) are deferred: their number and scope will be decided with the owner.
