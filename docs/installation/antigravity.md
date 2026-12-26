# Google Antigravity Setup

**Purpose:** Install AlphaSkill for Google Antigravity using `.agents/skills/alphaskill/`.

## Prerequisites

- AlphaSkill repo cloned locally
- Node.js `>= 18`

## Steps

```powershell
# Windows
.\installers\install.ps1 -TargetProject "C:\path\to\project" -Agent antigravity -Bootstrap
```

```sh
# macOS / Linux
sh ./installers/install.sh --target /path/to/project --agent antigravity --bootstrap
```

- Project-local path: `.agents/skills/alphaskill/SKILL.md` (shared cleanly with Codex)
- Global path (`-Global` / `--global`): `~/.gemini/config/skills/alphaskill/SKILL.md`
- Optional workspace snippet written inside `AGENTS.md` markers.

## Expected Output

`AlphaSkill Install Verification: PASS`. *(Live `agy` CLI invocation: `NOT_VERIFIED` locally.)*

## Troubleshooting

If installing Understand Anything separately for Antigravity, use its native plugin command (`agy plugin install ...`) — never its PowerShell script.

## Related Documentation

- [Adapter README](../../adapters/antigravity/README.md)
- [Codex Setup](codex.md)
