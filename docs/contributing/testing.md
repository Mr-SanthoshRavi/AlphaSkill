# Testing & Evaluations

**Purpose:** Verify code, skill links, security rules, installers, and docs before opening a PR.

## Required Checks

```bash
node scripts/verification/validate-skill.mjs
node --test evals/tests/*.test.mjs
node evals/run-evals.mjs
node scripts/security-audit/scan.mjs --target skills --strict
node scripts/security-audit/scan.mjs --target scripts --strict
node scripts/security-audit/scan.mjs --target docs --strict
node scripts/security-audit/scan.mjs --target adapters --strict
node scripts/security-audit/scan.mjs --target installers --strict
```

## Expected Output

- Validator: `PASS` (`0` broken links or JSON errors)
- Unit tests: `15/15` pass (or higher as tests grow)
- Eval suite: `23/23` pass across all 8 suites
- Strict self-security scans: `PASS` (`0` findings)

## Related Documentation

- [Pull Requests](pull-requests.md) · [Latest Eval Report](../../evals/reports/latest.md)
