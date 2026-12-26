# Windows Installation Guide

**Purpose:** Install, update, and uninstall AlphaSkill safely on Windows using PowerShell `5.1` or `7+`.

## Prerequisites

- Windows PowerShell `5.1` (built in) or PowerShell `7+`
- Node.js `>= 18`
- Git (to clone AlphaSkill)

## Steps

```powershell
# Preview first (zero changes)
.\installers\install.ps1 -TargetProject "C:\path\to\your-project" -Agent all -DryRun

# Project-local install (recommended default)
.\installers\install.ps1 -TargetProject "C:\path\to\your-project" -Agent all -Bootstrap

# Update later (creates backup; preserves .alphaskill/project and .alphaskill/tasks)
.\installers\update.ps1 -TargetProject "C:\path\to\your-project" -Agent all

# Uninstall (keeps .alphaskill/ runtime data unless -RemoveRuntimeData is passed)
.\installers\uninstall.ps1 -TargetProject "C:\path\to\your-project" -Agent all
```

**Global install (opt-in only):** add `-Global`.

## Expected Output

`AlphaSkill Install Verification: PASS` with checked `.agents/skills/alphaskill` and `.claude/skills/alphaskill` paths.

## Common Errors & Troubleshooting

- **`running scripts is disabled`:** invoke via `powershell -ExecutionPolicy Bypass -File .\installers\install.ps1 ...`, and prefer `node` or `npm.cmd` over `npm.ps1`.
- **Overwrite refused:** inspect the target folder before passing `-Force`.
- Paths with spaces are supported and regression-tested.

## Related Documentation

- [Installation Errors](../troubleshooting/installation-errors.md)
- [Safe Installation](../security/safe-installation.md)
