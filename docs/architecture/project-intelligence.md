# Project Intelligence Engine

**Purpose:** Inspect repositories before editing using `BOOTSTRAP`, `MAINTAIN`, or `AUDIT` modes.

![Operating modes diagram](../../assets/diagrams/project-modes.svg)

## Command

```bash
node scripts/project-audit/audit.mjs --target . --write
```

Detects languages, frameworks, build systems, API/DB/auth hints, CSS custom properties, tests, Git dirty state, and existing Understand Anything graphs (`.ua/knowledge-graph.json` or legacy `.understand-anything/`). Never stores `.env` values or secrets in `.alphaskill/project/`.

## Related Documentation

- [Resource Intelligence](resource-intelligence.md) · [Understand Anything](../integrations/understand-anything.md)
