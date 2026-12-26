# Installation Guide

Project-local installation is the default. No administrator privileges are required, and no optional external tools (Understand Anything, REA, Craft Anything, RTK, Headroom) are installed automatically.

## Windows (PowerShell 5.1 / 7+)

```powershell
# 1. Dry-run preview
.\installers\install.ps1 -TargetProject "C:\path\to\project" -Agent all -DryRun

# 2. Project-local install (Antigravity + Codex + Claude Code) with marker-delimited bootstrap
.\installers\install.ps1 -TargetProject "C:\path\to\project" -Agent all -Bootstrap

# Single-agent options: antigravity | codex | claude-code | generic
.\installers\install.ps1 -TargetProject "C:\path\to\project" -Agent claude-code

# Optional user-global install (explicit flag required)
.\installers\install.ps1 -Agent antigravity -Global

# Update (creates timestamped backup; preserves .alphaskill/project and .alphaskill/tasks)
.\installers\update.ps1 -TargetProject "C:\path\to\project" -Agent all

# Uninstall (preserves .alphaskill/ runtime data unless -RemoveRuntimeData is passed)
.\installers\uninstall.ps1 -TargetProject "C:\path\to\project" -Agent all
```

## macOS / Linux (`sh`)

```sh
sh ./installers/install.sh --target /path/to/project --agent all --dry-run
sh ./installers/install.sh --target /path/to/project --agent all --bootstrap
sh ./installers/update.sh --target /path/to/project --agent all
sh ./installers/uninstall.sh --target /path/to/project --agent all
```

## Installed Locations

| Agent | Project-Local Path | User-Global Path |
| :--- | :--- | :--- |
| Google Antigravity | `.agents/skills/alphaskill/` | `~/.gemini/config/skills/alphaskill/` |
| OpenAI Codex | `.agents/skills/alphaskill/` | `~/.agents/skills/alphaskill/` |
| Claude Code | `.claude/skills/alphaskill/` | `~/.claude/skills/alphaskill/` |
| Generic Agent | `.alphaskill/skill/` | — |

## Post-Install Validation

The installers automatically call `scripts/installation/verify-install.mjs` when Node.js is available. You can re-run it anytime:

```bash
node scripts/installation/verify-install.mjs --target /path/to/project --agent all
```

## Overwrite & Recovery Protection

- If a target directory exists without `name: alphaskill` in `SKILL.md`, the installer **refuses** to overwrite unless `-Force` / `--force` is explicitly provided.
- Reinstalling or updating an existing AlphaSkill copy creates a timestamped backup under `.alphaskill/backups/<timestamp>/`.
- Uninstalling removes only AlphaSkill's directory and `<!-- ALPHASKILL:START -->...<!-- ALPHASKILL:END -->` marker blocks, preserving all unrelated user instructions and files.
