# Linux Installation Guide

**Purpose:** Install, update, and uninstall AlphaSkill on Linux using POSIX `sh`.

> **Verification Note:** POSIX `sh` scripts were verified via Git Bash on Windows. Native Linux runtime execution is **`NOT_VERIFIED`** locally (covered in `.github/workflows/ci.yml`).

## Prerequisites

- Linux shell (`/bin/sh` or `bash`)
- Node.js `>= 18`
- Git

## Steps

```sh
sh ./installers/install.sh --target /path/to/your-project --agent all --dry-run
sh ./installers/install.sh --target /path/to/your-project --agent all --bootstrap
sh ./installers/update.sh --target /path/to/your-project --agent all
sh ./installers/uninstall.sh --target /path/to/your-project --agent all
```

Add `--global` only for explicit user-level installation.

## Expected Output

`AlphaSkill Install Verification: PASS` and `[OK]` entries for `.agents/skills/alphaskill` and `.claude/skills/alphaskill`.

## Troubleshooting

No `sudo` is needed for project-local or user-home installs. Never run the installer with root unless intentionally managing system-owned paths.

## Related Documentation

- [macOS Guide](macos.md)
- [Installation Errors](../troubleshooting/installation-errors.md)
