# Integration Adapter: RTK (Rust Token Killer)

- **Repository:** https://github.com/rtk-ai/rtk.git
- **Version Checked:** `1.4.0` (2026-12-26)
- **Role:** Optional CLI proxy that filters and compresses repetitive terminal outputs (`git`, builds, tests, logs).

## Licensing Notice (Important — 3 Distinct Editions)

- **Default edition (`rtk`)**: **Apache-2.0 + BUSL-1.1** (hook core, command filters, and compression/pipeline engine). Free for internal production use; **may not** be offered as a paid/hosted third-party commercial product or service.
- **OSS edition (`rtk-oss`, `RTK_EDITION=oss`)**: **Apache-2.0 only** (omits the BUSL-1.1 compression engine, pipelines, methods, tasks, and `PostToolUse` file/MCP compression).
- **Proxy daemon (`rtk-proxy`)**: **BUSL-1.1** (local daemon relaying/compressing provider API traffic; Change Date `2030-09-09` converts to Apache-2.0; commercial inquiries: `contact@rtk-ai.app`).
- Review corporate/project license policy before choosing an edition. Never bundle or redistribute RTK binaries inside AlphaSkill; users install directly from official RTK sources.

## Installation & Configuration (User-Approved Only)

- **Windows:**
  ```powershell
  winget install rtk-ai.rtk
  ```
- **Google Antigravity (prefer workspace-scoped):**
  ```bash
  rtk init --agent antigravity
  ```
  *(Global `rtk init -g --agent antigravity` modifies user profile config — require explicit user approval first.)*

## Safety & Accuracy Rules

- Never strip error messages, assertion diffs, stack traces, file paths, or line numbers.
- Benchmark actual output before keeping hooks enabled: `node scripts/token-benchmark/benchmark.mjs --target .`.

## Fallback

AlphaSkill's built-in bounded/filtered compressor inside `scripts/token-benchmark/benchmark.mjs` runs with zero extra dependencies.
