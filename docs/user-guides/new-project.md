# New Project Guide (`BOOTSTRAP`)

**Purpose:** Scaffold a new full-stack application with clean architecture, design tokens, and tests from day one.

![Operating modes diagram](../../assets/diagrams/project-modes.svg)

## Prerequisites

- Empty or minimal directory
- AlphaSkill installed project-locally (or run from repo root)

## Steps

1. Run `node scripts/project-audit/audit.mjs --target . --write` to confirm `BOOTSTRAP` mode.
2. Extract requirements: `node scripts/intent/extract-intent.mjs --text "<your prompt>"`.
3. Ask the agent to follow `skills/alphaskill/workflows/new-project.md`: build vertical slices (config -> schema -> API + validation + auth -> UI states -> tests).
4. Run `security-audit`, `consistency-audit`, `responsive-audit`, and `dependency-audit`.

## Expected Output

Working vertical slice with `.alphaskill/project/profile.md`, tests, and explicit `PASS` / `NOT_VERIFIED` status.

## Troubleshooting

Supply real business facts (pricing numbers, auth provider, deployment target) — AlphaSkill refuses to invent legal or billing values.

## Related Documentation

- [Existing Project](existing-project.md) · [Architecture Overview](../architecture/overview.md)
