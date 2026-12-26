# Backend Engineering

A feature is **never** complete merely because its UI renders. Verify the full server-side contract, security, persistence, and error paths.

## Checklist

- **API contracts**: consistent HTTP methods, status codes (`200/201/204`, `400/401/403/404/409/422/429/500`), request/response schemas, and backward compatibility with existing consumers.
- **Input validation**: validate body, query, path params, headers, and uploaded files at the boundary with strict allowlists (types, lengths, enums, numeric bounds). Reject unknown fields on sensitive mutations (prevent mass assignment).
- **Authentication & authorization**:
  - Verify identity on every protected route (default deny).
  - Verify **object-level ownership / tenant isolation / RBAC** on every read/write/delete—never trust `userId`, `role`, or `price` sent from the client.
- **Business logic integrity**: calculate prices, discounts, totals, billing periods, and entitlements on the server from the authoritative data source.
- **Error handling**: return structured, safe error payloads; never leak stack traces, SQL/ORM internals, filesystem paths, or env values in production responses.
- **Idempotency & concurrency**: protect payments, webhooks, and critical writes with idempotency keys, atomic updates, or database transactions.
- **Observability & hygiene**: structured logs with request IDs; **never** log passwords, tokens, API keys, full card numbers, or unnecessary PII.
- **Timeouts & external calls**: set explicit timeouts, handle partial failures, and avoid unbounded retries or SSRF (validate outbound URLs).
