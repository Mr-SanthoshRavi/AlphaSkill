# Common Errors

**Purpose:** Resolve everyday CLI and workflow errors quickly.

- **`npm.ps1 cannot be loaded` (Windows):** run scripts directly with `node` or use `npm.cmd`.
- **`python3` opens Microsoft Store (Windows):** AlphaSkill core needs only Node.js (`>= 18`), not Python.
- **`runtimeRendering: NOT_VERIFIED`:** Playwright is optional; static HTML/CSS/WCAG checks still ran.
- **Task stops at `BLOCKED`:** repair cap of `3` rounds exhausted. Inspect `.alphaskill/tasks/<id>/verification.json` (`repairHistory`).
- **Consistency check flags `CONSIST-EMAIL`:** confirm whether multiple emails are intentional or stale.

## Related Documentation

- [Installation Errors](installation-errors.md) · [Compatibility Matrix](compatibility.md)
