# Development Guide

## Prerequisites

- Node.js `>= 18.0.0` (developed and tested locally on `v26.15.0`).
- Zero external npm packages required.

## Repository Checks

```bash
# On Windows, use node directly (or npm.cmd if PowerShell blocks npm.ps1)
node scripts/verification/validate-skill.mjs
node --test evals/tests/*.test.mjs
node evals/run-evals.mjs
```

## Adding a Reference or Workflow

1. Create a focused Markdown file in `skills/alphaskill/references/` or `skills/alphaskill/workflows/`.
2. Link it from `skills/alphaskill/SKILL.md` (do not inline bulky content into `SKILL.md`).
3. Run `node scripts/verification/validate-skill.mjs` to verify frontmatter rules, link integrity, and JSON schemas.

## Adding an Optional Integration

1. Verify official repository URL, license, latest release/version, install commands, and security/privacy behavior.
2. Add an entry in `skills/alphaskill/templates/integration-registry.json`.
3. Create `skills/alphaskill/integrations/<id>/README.md` and `adapter.json`.
4. Add dynamic detection in `scripts/integrations/detect.mjs` with an honest fallback.
5. Add unit/eval coverage verifying absent-tool fallback behavior.
