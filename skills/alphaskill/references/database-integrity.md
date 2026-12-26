# Database Integrity

Protect schema correctness, existing records, query safety, and recoverability.

## Checklist

- **Parameterization**: always use parameterized queries / ORM bindings; never concatenate untrusted input into SQL, MongoDB operators (`$where`, unvalidated object filters), or shell calls.
- **Constraints & types**: enforce `NOT NULL`, `UNIQUE`, foreign keys, check constraints, and appropriate numeric precision (store money in integer minor units such as cents/paise, never floating point).
- **Migrations**:
  - Prefer additive, backward-compatible migrations (expand -> backfill -> switch -> contract).
  - Never run destructive drops, truncates, or irreversible column changes on production/real data without explicit user authorization and a verified backup/rollback plan.
  - Ensure down/rollback strategy or recovery notes exist.
- **Transactions**: wrap multi-document/multi-row writes affecting invariants (orders + payments + entitlements) in atomic transactions where supported.
- **Indexing & scale**: index foreign keys, lookup predicates, and sort columns; avoid unbounded `SELECT *` / full-collection scans on user-facing lists (use pagination).
- **Persistence verification**: confirm created/updated records actually persist across reloads/restarts and handle missing/duplicate/conflict errors cleanly (`404`/`409`).
- **Sensitive fields**: hash passwords with modern memory-hard KDFs (`argon2id`, `scrypt`, `bcrypt`), never return password hashes/tokens in API projections, and encrypt sensitive secrets at rest.
