# Architecture Planning & Impact Analysis

Before editing non-trivial code, map every affected layer and design the smallest change that cleanly satisfies all requirements.

## Impact Mapping Checklist

Trace the requirement across all potentially coupled surfaces:

- **UI / Views**: pages, forms, navigation, header, footer, modals, FAQ, empty/loading/error states.
- **API / Contracts**: endpoints, request/response schemas, status codes, versioning, pagination, backward compatibility.
- **Business Logic**: pricing calculations, billing intervals, entitlements, state transitions, validation rules.
- **Data / Persistence**: schemas, indexes, migrations, seeds, caching keys, backups/rollbacks.
- **Auth & Security**: authentication checks, role/ownership authorization, rate limits, CSRF/CORS, audit logs.
- **Cross-Cutting Content**: SEO metadata, OpenGraph tags, email templates, help/FAQ copy, docs, analytics events.
- **Tests**: unit, integration, contract, UI/responsive, security, regression.

Example impact tree (Pricing update):

```text
Pricing update
  ├── Pricing page & plan selector
  ├── Subscription API & validation schema
  ├── Database pricing/plan model & migration
  ├── Payment provider integration / webhooks
  ├── Footer & navigation pricing references
  ├── FAQ & comparison table
  ├── SEO / structured data metadata
  └── Billing / receipt email templates
```

## Planning Decisions

1. **Reuse before creating**: extend existing components, services, config modules, and utilities rather than inventing parallel abstractions.
2. **Centralize sources of truth**: extract duplicated constants (pricing tiers, contact details, plan limits) into a shared config/data module when safe and minimal.
3. **Avoid unnecessary dependencies**: justify any new package by compatibility, maintenance, license, security, bundle size, and footprint.
4. **Gate risky actions**: require explicit user approval before destructive migrations, dropping columns/data, changing production configs, expanding IAM/permissions, provisioning paid services, or modifying global agent settings.
5. **Record ADRs** for meaningful architectural trade-offs using [`../templates/architecture-decision.md`](../templates/architecture-decision.md).

## Task Artifacts

For medium/large tasks, create `.alphaskill/tasks/<task-id>/` with:
- `requirements.yaml`
- `implementation-plan.md`
- `impact-map.md`
- `change-log.md`
- `verification.json`
- `final-report.md`
