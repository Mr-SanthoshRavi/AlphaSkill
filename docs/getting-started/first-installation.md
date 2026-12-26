# First Installation

**Purpose:** Install AlphaSkill project-locally in under two minutes with a dry-run preview first.

![Step-by-step installation workflow diagram](../../assets/diagrams/installation-flow.svg)

## Prerequisites

- Local clone of AlphaSkill
- Target project directory
- Node.js `>= 18` (for `verify-install.mjs` and helper CLI scripts)

## Step-by-Step (Project-Local Default)

**Windows (PowerShell 5.1 / 7+):**
```powershell
.\installers\install.ps1 -TargetProject "C:\path\to\your-project" -Agent all -DryRun
.\installers\install.ps1 -TargetProject "C:\path\to\your-project" -Agent all -Bootstrap
```

**macOS / Linux (`sh`):**
```sh
sh ./installers/install.sh --target /path/to/your-project --agent all --dry-run
sh ./installers/install.sh --target /path/to/your-project --agent all --bootstrap
```

## Expected Output

```text
AlphaSkill Install Verification: PASS
  Checked: <target>/.agents/skills/alphaskill
  Checked: <target>/.claude/skills/alphaskill
AlphaSkill install complete. Optional external tools were NOT automatically installed.
```

## Troubleshooting

See [Installation Errors](../troubleshooting/installation-errors.md) if PowerShell blocks scripts or refuses to overwrite an existing directory.

## Related Documentation

- [Your First Task](first-task.md)
- [Safe Installation](../security/safe-installation.md)
