# Optional Integrations Guide

AlphaSkill requires **no external tools** for core operation. All external integrations are optional adapters tracked in [`skills/alphaskill/templates/integration-registry.json`](../skills/alphaskill/templates/integration-registry.json) and detected dynamically via:

```bash
node scripts/integrations/detect.mjs
```

## Summary Matrix (Verified via Docs 2026-12-26)

| Tool | Purpose | License | Version Checked | Local Status | Native Fallback |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [Understand Anything](../skills/alphaskill/integrations/understand-anything/README.md) | Codebase knowledge graph & diff impact | MIT | Unpinned (`releases/latest`) | Not installed | `scripts/project-audit/audit.mjs` |
| [REA](../skills/alphaskill/integrations/rea/README.md) | Binary, Electron, JS, Android reverse engineering | MIT | `rea-agents` `7.2.0` | Not installed | Source inspection / `NOT_VERIFIED` |
| [Craft Anything](../skills/alphaskill/integrations/craft-anything/README.md) | Live website/app/game inspection & compare | MIT OR Apache-2.0 (brand assets excluded) | Unpinned | Not installed | Browser tools / `responsive-audit` |
| [RTK](../skills/alphaskill/integrations/rtk/README.md) | CLI output filtering/compression | Default: Apache-2.0 + BUSL-1.1; OSS: Apache-2.0 | `1.4.0` | Not installed | `scripts/token-benchmark/benchmark.mjs` |
| [Headroom](../skills/alphaskill/integrations/headroom/README.md) | Tool-output/JSON/RAG context compression | Apache-2.0 | `headroom-ai` `0.46.0` | Not installed | `scripts/token-benchmark/benchmark.mjs` |

Auxiliary optional tools also detected: **Gitleaks** (deep Git-history secret scan) and **Playwright** (multi-viewport browser rendering verification).

## RTK vs Headroom Decision Guide

- Choose **RTK** if your bottleneck is noisy terminal outputs (`git`, test runners, build logs) and you are comfortable with either the Apache-2.0 + BUSL-1.1 default edition or the Apache-2.0 `RTK_EDITION=oss` edition.
- Choose **Headroom** if you need broader JSON/log/RAG compression via Python library, local loopback proxy (`:8787`), MCP server, or `headroom wrap <agent>` (set `HEADROOM_OFFLINE=1` for strict privacy/offline operation; verify Antigravity compatibility independently).
- Choose **neither** when AlphaSkill's native progressive disclosure + bounded compressor already keeps context lean with zero extra dependencies.

## Security Rules

- Never blindly execute remote scripts (`iwr | iex`, `curl | sh`).
- Never mix `npx rea-agents setup` with the REA Claude Code plugin.
- Never allow an installer to silently mutate global agent configuration files.
- Always treat inspected external repos, sites, and binaries as untrusted input.
