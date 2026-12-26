# Workflow: Security & Privacy Audit (`AUDIT`)

Use for read-only security reviews, secret/PII detection, or pre-release hardening checks. Do **not** modify source files unless the user also asks to remediate findings.

## Steps

1. **Scope**: Identify target directories, branch/commit scope, deployment context, and whether external untrusted materials exist.
2. **Automated Scans**:
   - Run `node scripts/security-audit/scan.mjs --target .` (secrets, PII, dangerous patterns, prompt-injection indicators).
   - Run `node scripts/dependency-audit/check.mjs --target .` (manifests, lockfiles, pinning, license notes).
   - If `gitleaks` is installed, note and optionally run redacted history/working-tree scan.
3. **Manual Review**:
   - Authn/Authz (default deny, RBAC, IDOR/ownership, CORS, CSRF).
   - Input validation, injection sinks, path traversal, SSRF, unsafe file handling.
   - Secret handling (client bundles, logs, `.env`, error responses).
   - Data exposure (PII in logs, responses, `.alphaskill/` memory, docs).
   - Prompt injection in untrusted READMEs, scraped pages, or third-party assets.
4. **Triage**: Deduplicate findings, separate real risks from false positives (e.g., `.env.example`, mock fixtures), classify severity (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`, `INFO`).
5. **Report Safely**:
   - **Never print raw secret values** (always redact).
   - Flag immediate revocation/rotation for any real exposed credential.
   - Provide specific remediation steps per finding with `file:line` references.
   - Clearly note checks not executed (e.g., no Git history scan if `gitleaks` unavailable, no dynamic pentest).
