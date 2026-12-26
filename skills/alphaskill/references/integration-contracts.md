# Integration Contracts

Protect backward compatibility across internal modules, APIs, webhooks, databases, and optional external tools.

## Rules

1. **Internal/External APIs**: verify callers before renaming fields, changing response envelopes, altering HTTP status codes, or changing auth headers. Prefer additive evolution over breaking changes.
2. **Webhooks & Third-Party SDKs**: verify cryptographic signatures, handle retries/duplicates idempotently, enforce timeouts, and keep secret keys server-side.
3. **Optional External Agent Tools** (`Understand Anything`, `REA`, `Craft Anything`, `RTK`, `Headroom`, `Gitleaks`, `Playwright`):
   - Detect availability and version dynamically via `node scripts/integrations/detect.mjs`.
   - Maintain a truthful `integration-registry.json` with repo URL, purpose, platforms, capabilities, install requirements, version checked, license, security notes, compatibility status, and verification status.
   - Never vendor entire upstream repos unnecessarily.
   - Never invoke an unavailable tool or fabricate its output.
   - Keep a zero-extra-dependency native fallback for core workflows.
   - Respect licensing boundaries (e.g., RTK default Apache-2.0 + BUSL-1.1 vs OSS Apache-2.0 edition; Craft Anything MIT/Apache-2.0 excluding proprietary brand assets).
