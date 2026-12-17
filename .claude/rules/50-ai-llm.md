# AI / LLM rules (always applies)

- **Product rule (from CLAUDE.md):** the Smartger product has no AI features. Do not add AI to the app, do not predict prices with AI, do not state promised returns, and do not build valuation tools. Changing this requires an explicit owner decision recorded as an ADR.
- AI research (model choice, evals, prompts) is allowed as **documentation only** in `docs/research/`, until the owner approves an AI feature.
- For Claude/Anthropic model facts (IDs, pricing, limits), use the built-in `claude-api` skill, not memory.
- Any future AI feature must be designed with: a prompt-injection threat model; no secrets in prompts; source and date shown for any AI-assisted text; human review before publication; evaluation before launch; cost estimate approved by the owner.
