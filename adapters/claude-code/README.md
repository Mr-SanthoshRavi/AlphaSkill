# Claude Code Adapter

Claude Code discovers project-local skills under `.claude/skills/<name>/SKILL.md` and user-global skills under `~/.claude/skills/<name>/SKILL.md`.

## Project-Local Installation

```powershell
# Windows PowerShell
.\installers\install.ps1 -TargetProject "C:\path\to\your-project" -Agent claude-code
```

```sh
# macOS / Linux
sh ./installers/install.sh --target /path/to/your-project --agent claude-code
```

## Installed Path

- Skill manifest: `.claude/skills/alphaskill/SKILL.md`
- Bundled scripts: `.claude/skills/alphaskill/scripts/`
- Runtime directory: `.alphaskill/` (`project/`, `tasks/`, `backups/`)
- Optional project bootstrap snippet: append [`CLAUDE.snippet.md`](./CLAUDE.snippet.md) into `CLAUDE.md` (done safely with markers only when `-Bootstrap` / `--bootstrap` is passed).

## Notes

- Keep `CLAUDE.md` lightweight; do **not** paste `SKILL.md` or `references/` into `CLAUDE.md`.
- Claude Code's progressive disclosure loads only `name` and `description` at startup and pulls `SKILL.md` when a task matches.
- Optional native plugin commands for external integrations (e.g., `/plugin marketplace add KnowifyLab/Understand-Anything`) must be run intentionally by the user, never silently by AlphaSkill.
