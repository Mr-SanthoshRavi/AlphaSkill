# OpenAI Codex Adapter

OpenAI Codex discovers skills from `.agents/skills/<name>/SKILL.md` walking upward from `$CWD` to `$REPO_ROOT` (and globally from `$HOME/.agents/skills/`). Persistent repository rules live in `AGENTS.md`.

## Project-Local Installation

```powershell
# Windows PowerShell
.\installers\install.ps1 -TargetProject "C:\path\to\your-project" -Agent codex
```

```sh
# macOS / Linux
sh ./installers/install.sh --target /path/to/your-project --agent codex
```

## Installed Path

- Skill manifest: `.agents/skills/alphaskill/SKILL.md`
- Bundled scripts: `.agents/skills/alphaskill/scripts/`
- Runtime directory: `.alphaskill/`
- Optional bootstrap snippet: append [`AGENTS.snippet.md`](./AGENTS.snippet.md) into `AGENTS.md` when `-Bootstrap` / `--bootstrap` is passed.

## Notes

- Because Antigravity and Codex share `.agents/skills/alphaskill/`, specifying `-Agent all` installs `.agents/skills/alphaskill/` once plus `.claude/skills/alphaskill/` for Claude Code.
- Keep `AGENTS.md` concise; rely on progressive disclosure so references load only when needed.
