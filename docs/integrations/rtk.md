# Integration Guide: RTK (Rust Token Killer)

**Purpose:** Filter and compress repetitive terminal/CLI outputs (`git`, builds, tests, logs).

- **Repository:** https://github.com/rtk-ai/rtk · **Version Checked:** `1.4.0` (2026-12-26)
- **License (3 editions):**
  - `rtk` (default): **Apache-2.0 + BUSL-1.1** (free internal production use; paid/hosted third-party commercial service restricted)
  - `rtk-oss` (`RTK_EDITION=oss`): **Apache-2.0 only** (omits BUSL-1.1 compression engine & `PostToolUse` file/MCP compression)
  - `rtk-proxy`: **BUSL-1.1** (Change Date `2030-09-09` -> Apache-2.0; commercial inquiries: `contact@rtk-ai.app`)
- **Optional:** Yes · **Local Status:** `NOT_INSTALLED` (`NOT_VERIFIED` live)

## Setup (User-Approved Only)

- Windows: `winget install rtk-ai.rtk`
- Antigravity workspace-scoped init: `rtk init --agent antigravity` (avoid global `-g` without explicit approval)

## Troubleshooting & Fallback

Verify complete error messages, stack traces, and `file:line` references remain intact. Review corporate license policy before selecting default vs OSS edition. When absent, AlphaSkill uses `scripts/token-benchmark/benchmark.mjs`.

## Related Documentation

- [Headroom Guide](headroom.md) · [Canonical Adapter README](../../skills/alphaskill/integrations/rtk/README.md)
