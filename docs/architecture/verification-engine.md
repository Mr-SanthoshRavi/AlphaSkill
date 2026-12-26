# Verification Engine

**Purpose:** Combine static audits, unit tests, evaluations, and honest disclosure of unrun checks.

## Verification Scripts

| Script | Responsibility |
| :--- | :--- |
| `scripts/verification/validate-skill.mjs` | Frontmatter, links, JSON schemas, registry, required deliverables |
| `scripts/security-audit/scan.mjs` | Redacted secrets, PII, OWASP sinks, `.env*` presence, prompt injection |
| `scripts/consistency-audit/check.mjs` | Cross-project pricing, plan, currency, email, copyright drift |
| `scripts/responsive-audit/check.mjs` | Viewport meta, zoom, `alt`, fixed widths, `100vh`, invisible text, WCAG AA contrast |
| `scripts/dependency-audit/check.mjs` | Lockfile, pinning, license field, unresolved local imports |
| `scripts/token-benchmark/benchmark.mjs` | Measured compression + error/`file:line` retention benchmark |

## Related Documentation

- [Independent Release Audit](../release-audit-v1.0.0.md)
