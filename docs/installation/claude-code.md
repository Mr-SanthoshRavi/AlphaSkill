# Claude Code Setup

**Purpose:** Install AlphaSkill for Claude Code using `.claude/skills/alphaskill/`.

## Prerequisites

- AlphaSkill repo cloned locally
- Node.js `>= 18`

## Steps

```powershell
# Windows
.\installers\install.ps1 -TargetProject "C:\path\to\project" -Agent claude-code -Bootstrap
```

```sh
# macOS / Linux
sh ./installers/install.sh --target /path/to/project --agent claude-code --bootstrap
```

- Project-local path: `.claude/skills/alphaskill/SKILL.md`
- Global path (`-Global` / `--global`): `~/.claude/skills/alphaskill/SKILL.md`
- Bootstrap snippet appended inside `CLAUDE.md` markers (`<!-- ALPHASKILL:START -->...<!-- ALPHASKILL:END -->`).

## Expected Output

`verify-install.mjs` passes with `36/36` internal links valid inside the installed `SKILL.md`. *(Live `claude` CLI invocation: `NOT_VERIFIED` locally.)*

## Troubleshooting

Keep `CLAUDE.md` lightweight — never paste `references/` into it.

## Related Documentation

- [Adapter README](../../adapters/claude-code/README.md)
- [Antigravity Setup](antigravity.md)
