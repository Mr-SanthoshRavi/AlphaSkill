# Why AlphaSkill?

**Purpose:** Compare ordinary single-shot coding prompts with AlphaSkill's structured, progressive-disclosure engineering workflow.

## Common Failure Modes AlphaSkill Reduces

- **Requirement drift:** updating a pricing page while forgetting footer, FAQ, SEO metadata, and API logic.
- **UI-only completion:** building attractive components while leaving backend validation, authz, or persistence incomplete.
- **Unnecessary rewrites:** ignoring existing tokens, architecture, or uncommitted Git changes.
- **False completion claims:** reporting "done" without test evidence or hiding unverified gaps.
- **Context waste:** bulk-reading huge files and verbose logs on every turn.
- **Endless retry loops:** repeating failing fixes without root-cause diagnosis or a stop condition.

## Honest Expectations

AlphaSkill **does not** guarantee bug-free or 100% secure code. It structures the agent's workflow, provides zero-dependency local audits, enforces explicit states (`PASS`, `FAIL`, `BLOCKED`, `NOT_VERIFIED`), and caps unresolved repairs at **3 rounds**.

## Troubleshooting

If an agent ignores AlphaSkill, ensure `SKILL.md` is installed in the agent's discovery folder (`.agents/skills/alphaskill/` or `.claude/skills/alphaskill/`) and pass `-Bootstrap` / `--bootstrap` during installation.

## Related Documentation

- [First Installation](first-installation.md)
- [Implementation & Repair Loop](../architecture/implementation-loop.md)
