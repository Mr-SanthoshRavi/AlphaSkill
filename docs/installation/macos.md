# macOS Installation Guide

**Purpose:** Install, update, and uninstall AlphaSkill on macOS using POSIX `sh`.

> **Verification Note:** POSIX `sh` scripts were verified via Git Bash on Windows. Native macOS runtime execution is **`NOT_VERIFIED`** locally (covered in `.github/workflows/ci.yml`).

## Prerequisites

- macOS with `/bin/sh`
- Node.js `>= 18`
- Git

## Steps

```sh
sh ./installers/install.sh --target /path/to/your-project --agent all --dry-run
sh ./installers/install.sh --target /path/to/your-project --agent all --bootstrap
sh ./installers/update.sh --target /path/to/your-project --agent all
sh ./installers/uninstall.sh --target /path/to/your-project --agent all
```

Add `--global` only if you intentionally want user-wide installation.

## Expected Output

`AlphaSkill Install Verification: PASS` and confirmation that no optional external tools were auto-installed.

## Troubleshooting

Ensure the target directory already exists before running `--target`. See [Installation Errors](../troubleshooting/installation-errors.md).

## Related Documentation

- [Linux Guide](linux.md)
- [Safe Installation](../security/safe-installation.md)
