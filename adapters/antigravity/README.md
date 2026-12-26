# Google Antigravity Adapter

Google Antigravity discovers workspace skills under `.agents/skills/<name>/SKILL.md` (also supporting `.agent/`, `_agents/`, `_agent/`) and global customizations under `~/.gemini/config/`. It also reads hierarchical `AGENTS.md` / `GEMINI.md` and `.agents/rules/*.md`.

## Project-Local Installation

```powershell
# Windows PowerShell
.\installers\install.ps1 -TargetProject "C:\path\to\your-project" -Agent antigravity
```

```sh
# macOS / Linux
sh ./installers/install.sh --target /path/to/your-project --agent antigravity
```

## Installed Path

- Skill manifest: `.agents/skills/alphaskill/SKILL.md`
- Bundled scripts: `.agents/skills/alphaskill/scripts/`
- Runtime directory: `.alphaskill/` (`project/`, `tasks/`, `backups/`)
- Optional workspace bootstrap snippet: append [`AGENTS.snippet.md`](./AGENTS.snippet.md) into `AGENTS.md` when `-Bootstrap` / `--bootstrap` is requested.

## Notes

- Antigravity loads only skill `name` and `description` at session startup and loads `SKILL.md` on demand.
- Because Antigravity and OpenAI Codex share `.agents/skills/alphaskill/`, a single install serves both platforms cleanly.
- Do **not** use Understand Anything's `install.ps1` for Antigravity; use its documented native plugin command (`agy plugin install ...`) after reviewing.
