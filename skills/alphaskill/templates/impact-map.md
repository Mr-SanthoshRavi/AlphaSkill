# Impact Map

- **Task ID:** `<task-id>`
- **Triggering Change:** `<short description>`

## Coupled Surfaces

```text
<Feature or Change>
  ├── UI / Views: <pages, header, footer, FAQ>
  ├── API / Contracts: <endpoints, validation>
  ├── Business Logic: <services, calculations>
  ├── Database / State: <models, migrations, seeds>
  ├── Auth / Security: <roles, ownership, rate limits>
  ├── Cross-Cutting Content: <SEO, OpenGraph, email templates, docs>
  └── Tests: <unit, integration, responsive, security, regression>
```

## Source of Truth

- Primary config / module: `<path or DB table>`
- Duplicated locations requiring sync: `<list>`

## Pre-Existing Issues Observed

- Record baseline failures separately so they are not confused with regressions.
