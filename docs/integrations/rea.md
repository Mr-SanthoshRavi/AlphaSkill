# Integration Guide: REA (Reverse Engineer Anything)

**Purpose:** Inspect compiled binaries, Electron/JS bundles, Android APKs, and firmware when source code is unavailable.

- **Repository:** https://github.com/morluto/rea · **Package:** `rea-agents` (`7.2.0` checked 2026-12-26)
- **License:** MIT
- **Optional:** Yes · **Local Status:** `NOT_INSTALLED` (`NOT_VERIFIED` live)

## Prerequisites

- Node.js `v22.19+`, `v24.11+`, or `v26+`
- Authorized target artifact only (do **not** invoke when normal source code suffices)

## Setup (User-Approved Only)

Run from a trusted directory outside your target project after reviewing the setup plan:

```bash
npx rea-agents@latest setup
npx rea-agents@latest doctor
```

## Licensing Disclaimer

REA's MIT license (`Copyright (c) 2026 morluto`) grants **no** rights, keys, or entitlements to proprietary tools (IDA Pro / Hex-Rays, Hopper, JEB). Trials/demos stay bound by vendor terms, and cracked copies or bypassing license restrictions are prohibited. Upstream REA dependencies retain their own licenses (`THIRD_PARTY_NOTICES.md`).

## Troubleshooting

Do not combine `npx rea-agents setup` with the Claude Code plugin to avoid duplicate MCP servers. See [Canonical Adapter README](../../skills/alphaskill/integrations/rea/README.md).

## Related Documentation

- [Resource Intelligence](../architecture/resource-intelligence.md)
