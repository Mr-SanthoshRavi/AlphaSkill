# Troubleshooting

## `npm.ps1 cannot be loaded because running scripts is disabled` (Windows)

Windows PowerShell's default ExecutionPolicy may block `npm.ps1` and `npx.ps1`. Run AlphaSkill directly via `node` (e.g., `node evals/run-evals.mjs`), use `npm.cmd`, or run installers with:

```powershell
powershell -ExecutionPolicy Bypass -File .\installers\install.ps1 -TargetProject "C:\path\to\project" -DryRun
```

## Installer refuses to overwrite an existing directory

By design, `install.ps1` and `install.sh` check that an existing `alphaskill/` directory contains `name: alphaskill` in `SKILL.md`. Inspect the directory first; pass `-Force` / `--force` only when you intend to replace it (a backup is still created under `.alphaskill/backups/`).

## `python3` launches Microsoft Store on Windows

AlphaSkill core scripts do not depend on Python; they run on pure Node.js (`>= 18`). If running optional Python tools like `headroom-ai`, invoke `python` or `py` directly if `python3` points to the WindowsApps stub.

## Responsive check says `runtimeRendering: NOT_VERIFIED`

Playwright is optional and not installed by default. Static HTML, CSS, viewport meta, fixed-width, invisible-text, and hex color-contrast checks still execute; live rendered layout across `320px`-`1440px` requires Playwright or another browser tool.

## Security scan flags a placeholder or mock value

`scripts/security-audit/scan.mjs` filters common `.env.example` and placeholder patterns, while intentionally keeping suspicious test fixtures visible when flagged. Review the `file:line` reference; never suppress real credentials.

## Repair loop stopped with `BLOCKED`

AlphaSkill caps unresolved repairs at **3 rounds** per requirement (`maxRepairRounds: 3`). Review `.alphaskill/tasks/<task-id>/verification.json` (`repairHistory` and `remainingIssues`) to inspect each root cause before deciding the next step.
