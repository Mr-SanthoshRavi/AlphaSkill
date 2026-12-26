# Integration Guide: Understand Anything

**Purpose:** Reuse codebase knowledge graphs when installed, with zero-dependency native fallback when absent.

- **Repository:** https://github.com/KnowifyLab/Understand-Anything
- **License:** MIT (verified via docs 2026-12-26)
- **Optional:** Yes · **Local Status:** `NOT_INSTALLED` (`NOT_VERIFIED` live)

## Prerequisites & Setup (User-Approved Only)

- **Claude Code:** `/plugin marketplace add KnowifyLab/Understand-Anything` then `/plugin install understand-anything`
- **Antigravity:** `agy plugin install https://github.com/KnowifyLab/Understand-Anything/tree/main/understand-anything-plugin` (do **not** use `install.ps1` for Antigravity)
- **Windows PowerShell:** download `install.ps1` to a temp file, inspect its full contents, and only then run explicitly — never blindly pipe `iwr | iex`.

## Expected Behavior

AlphaSkill detects `.ua/knowledge-graph.json` or legacy `.understand-anything/knowledge-graph.json` automatically via `node scripts/integrations/detect.mjs --target .` and falls back to `scripts/project-audit/audit.mjs` when absent.

## Troubleshooting

See [Canonical Adapter README](../../skills/alphaskill/integrations/understand-anything/README.md).

## Related Documentation

- [Project Intelligence](../architecture/project-intelligence.md)
