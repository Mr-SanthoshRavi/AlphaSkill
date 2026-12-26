# Generic Agent Adapter

For any AI coding agent that supports Markdown instructions or the open Agent Skills directory layout without built-in `.agents/skills/` or `.claude/skills/` discovery.

## Usage

1. Install AlphaSkill into `.agents/skills/alphaskill/` (or pass `-Agent generic` / `--agent generic` to place it under `.alphaskill/skill/`).
2. Add [`BOOTSTRAP.snippet.md`](./BOOTSTRAP.snippet.md) to the agent's project instruction file (for example `.cursorrules`, `SYSTEM.md`, or equivalent).
3. Ensure Node.js `>= 18` is available if the agent will run AlphaSkill's helper CLI scripts.

## Notes

- Avoid pasting the full reference library into the agent's system prompt. Point the agent to `SKILL.md` so it reads individual files on demand.
