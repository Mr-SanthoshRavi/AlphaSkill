# Installation Errors

**Purpose:** Troubleshoot PowerShell and POSIX `sh` installer errors.

- **ExecutionPolicy error on `install.ps1`:** run `powershell -ExecutionPolicy Bypass -File .\installers\install.ps1 -TargetProject "<dir>" -DryRun`.
- **`Refusing to overwrite unrelated directory`:** inspect the existing folder first; pass `-Force` / `--force` only if replacement is intentional.
- **`Skipping ... (missing SKILL.md or does not identify as alphaskill)` on uninstall:** safety guard preventing accidental deletion of unrelated folders.
- **Target directory does not exist:** create the target project folder before running `install.ps1` or `install.sh`.

## Related Documentation

- [Windows](../installation/windows.md) · [Safe Installation](../security/safe-installation.md)
