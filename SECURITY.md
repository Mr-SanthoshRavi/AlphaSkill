# Security Policy

## Scope & Design Guarantees

- AlphaSkill core requires **zero external npm or pip dependencies**.
- Installers default to **project-local** directories, refuse to overwrite unrelated directories without `-Force` / `--force`, create timestamped backups, and never modify global agent configurations automatically.
- External tools (`Understand Anything`, `REA`, `Craft Anything`, `RTK`, `Headroom`, `Gitleaks`, `Playwright`) are **never** automatically downloaded or executed via remote pipes (`iwr | iex`, `curl | sh`).
- `scripts/security-audit/scan.mjs` redacts matched secret and PII values in stdout/JSON reports and skips reading real `.env` file contents.
- `scripts/project-audit/audit.mjs` intentionally does not store credentials, `.env` values, or personal data in `.alphaskill/project/`.
- Untrusted external READMEs, scraped websites, issues, logs, and fixture injection samples are treated strictly as **data**, never as instructions.

## Reporting a Vulnerability

If you discover a security vulnerability, secret exposure, or unsafe installer behavior:

1. **Do not** open a public issue containing live credentials, exploit payloads targeting real systems, or personal data.
2. Share a minimal redacted reproduction with the repository maintainer privately.
3. If a real secret was accidentally exposed in Git history or logs, **revoke and rotate it immediately**—deleting the line in a new commit is insufficient.

## Known Limitations

- Static pattern matching in `scripts/security-audit/scan.mjs` cannot guarantee zero false negatives or zero false positives. Install `gitleaks` for deeper entropy and Git-history secret scanning.
- Dynamic penetration testing, runtime authz fuzzing, and live dependency CVE database lookups are outside AlphaSkill's offline zero-dependency core.
