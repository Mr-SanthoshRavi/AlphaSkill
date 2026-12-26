# Safe Installation

**Purpose:** Explain AlphaSkill's installer safety guarantees and how to inspect before running.

## Guarantees

1. **Project-local default** — never modifies `~/.gemini/config/`, `~/.agents/`, or `~/.claude/` unless `-Global` / `--global` is explicitly passed.
2. **Dry-run first** — preview every action with `-DryRun` / `--dry-run`.
3. **Overwrite protection** — refuses to overwrite or uninstall any directory lacking `SKILL.md` with `name: alphaskill`.
4. **Backup & rollback** — creates timestamped backups under `.alphaskill/backups/` and restores if copy fails.
5. **Marker-only edits** — touches only `<!-- ALPHASKILL:START -->...<!-- ALPHASKILL:END -->` blocks inside `AGENTS.md` / `CLAUDE.md`.
6. **Zero hidden installs** — never auto-installs RTK, Headroom, REA, Craft Anything, or Understand Anything, and never pipes remote scripts into shells.

## Related Documentation

- [Windows](../installation/windows.md) · [macOS](../installation/macos.md) · [Linux](../installation/linux.md)
