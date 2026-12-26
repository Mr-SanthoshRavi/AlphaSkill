# Data Consistency

A frequent AI-agent failure is updating the primary screen while leaving stale pricing, plan names, contact emails, branding, or limits across the rest of the project.

## Commonly Drifted Surfaces

- Pricing pages, plan cards, comparison tables
- Checkout / billing APIs, webhook handlers, database seeds
- Header/navigation badges & CTAs
- Footer copyright, pricing hints, support email, phone, address, social links
- FAQ / Help / Docs / Terms / README
- SEO `<title>`, `<meta description>`, OpenGraph, JSON-LD structured data
- Transactional email templates & invoices
- Environment config defaults & OpenAPI specs

## Protocol

1. **Locate the source of truth** (shared config module, database table, constants file).
2. **Audit before & after editing**:
   ```bash
   node scripts/consistency-audit/check.mjs --target .
   ```
3. **Prefer centralization** over adding more hardcoded duplicates—only refactor duplication inside the safe scope of the task.
4. **Sync legitimately duplicated surfaces** (static HTML, marketing emails, JSON-LD, README) and list every synced file in `change-log.md`.
5. **Never invent business facts.** Do **not** alter real legal text, pricing numbers, refund terms, addresses, phone numbers, or tax identifiers without explicit user instructions/authorization.
