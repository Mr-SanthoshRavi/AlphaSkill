# OpenAI Codex Setup

**Purpose:** Install AlphaSkill for OpenAI Codex using `.agents/skills/alphaskill/`.

## Prerequisites

- AlphaSkill repo cloned locally
- Node.js `>= 18`

## Steps

```powershell
# Windows
.\installers\install.ps1 -TargetProject "C:\path\to\project" -Agent codex -Bootstrap
```

```sh
# macOS / Linux
sh ./installers/install.sh --target /path/to/project --agent codex --bootstrap
```

- Project-local path: `.agents/skills/alphaskill/SKILL.md` (shared cleanly with Antigravity)
- Global path (`-Global` / `--global`): `~/.agents/skills/alphaskill/SKILL.md`
- Optional persistent repo rules placed inside `AGENTS.md` markers.

## Expected Output

`AlphaSkill Install Verification: PASS`. *(Live `codex` CLI invocation: `NOT_VERIFIED` locally.)*

## Troubleshooting

Run `-Agent all` once if you use Antigravity, Codex, and Claude Code in the same repository.

## Related Documentation

- [Adapter README](../../adapters/codex/README.md)
- [Claude Code Setup](claude-code.md)
