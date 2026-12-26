# Integration Adapter: Understand Anything

- **Repository:** https://github.com/KnowifyLab/Understand-Anything.git
- **License:** MIT
- **Role:** Optional codebase knowledge-graph analysis and incremental impact exploration.
- **Status in this workspace:** Not installed locally; docs verified on 2026-12-26.

## Detection & Reuse Rules

1. Run `node scripts/integrations/detect.mjs --target .`.
2. Reuse existing `.ua/knowledge-graph.json` (current) or `.understand-anything/knowledge-graph.json` (legacy) before running fresh analysis.
3. Prefer incremental updates (`/understand`, `/understand-diff`) over full rebuilds on small changes.
4. Never require paid cloud publishing.

## Safe Installation (User-Approved Only)

- **Claude Code:**
  ```text
  /plugin marketplace add KnowifyLab/Understand-Anything
  /plugin install understand-anything
  ```
- **Google Antigravity (native plugin — do NOT use `install.ps1` for Antigravity):**
  ```bash
  agy plugin install https://github.com/KnowifyLab/Understand-Anything/tree/main/understand-anything-plugin
  ```
- **Windows PowerShell (safe inspect-before-run — never blindly pipe `iwr | iex`):**
  ```powershell
  $installer = Join-Path $env:TEMP "understand-anything-install.ps1"
  $url = "https://raw.githubusercontent.com/KnowifyLab/Understand-Anything/main/install.ps1"
  Invoke-WebRequest -Uri $url -OutFile $installer
  Get-Content $installer
  # Review completely and obtain confirmation before executing:
  # & $installer
  ```

## Fallback

When unavailable, AlphaSkill runs its native reconnaissance engine:
```bash
node scripts/project-audit/audit.mjs --target . --write
```
