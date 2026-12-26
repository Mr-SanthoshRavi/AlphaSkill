# Existing Project Guide (`MAINTAIN`)

**Purpose:** Add features or refactor inside an established repository without breaking working behavior or uncommitted Git edits.

## Prerequisites

- Existing codebase with optional Git history and tests

## Steps

1. Inspect Git status and baseline tests before changing code.
2. Reuse `.ua/knowledge-graph.json` (or legacy `.understand-anything/`) if present; otherwise run `node scripts/project-audit/audit.mjs --target . --write`.
3. Follow `skills/alphaskill/workflows/existing-project.md`: keep changes minimal, preserve API contracts, and run regression checks.

## Expected Output

Scoped diff preserving existing conventions and uncommitted changes, plus regression summary.

## Troubleshooting

If pre-existing tests already fail, record them separately in `impact-map.md` rather than hiding or deleting them.

## Related Documentation

- [Feature Development](feature-development.md) · [Bug Fixing](bug-fixing.md)
