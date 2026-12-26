# Integration Adapter: Headroom

- **Repository:** https://github.com/headroomlabs-ai/headroom.git
- **Version Checked:** `headroom-ai` `0.46.0` on PyPI (2026-12-26)
- **License:** Apache-2.0
- **Role:** Optional context compression for tool outputs, JSON payloads, logs, file reads, and RAG results via Python library, local loopback proxy (`:8787`), agent wrapper, or MCP server.

## Compatibility Notes

- First-class `headroom wrap <agent>` targets verified in upstream docs include Claude Code, Codex, Cursor, Aider, GitHub Copilot CLI, and Continue.
- **Google Antigravity compatibility must be verified independently** — do not assume `headroom wrap antigravity` is supported.
- Node/TS SDK (`npm install headroom-ai`) requires the Python-backed local proxy running on localhost.
- Do **not** assume RTK and Headroom must both be installed together; benchmark on real tasks first.

## Privacy & Network Behavior

- Local loopback proxy binds `127.0.0.1:8787` by default.
- Upstream sends a minimal anonymous usage beacon (compression ratios/counters/OS/install ID; **no** prompts or code) unless disabled.
- **Recommended strict-privacy / offline mode:**
  ```bash
  HEADROOM_OFFLINE=1
  ```
  This blocks update checks, downloads, and telemetry beacons.

## Installation (User-Approved Only)

```bash
pip install headroom-ai            # Python library
pip install "headroom-ai[proxy]"   # Local proxy + MCP
# Optional MCP registration: headroom mcp install
```

## Fallback

AlphaSkill's native bounded/filtered compressor (`scripts/token-benchmark/benchmark.mjs`) works with zero external installs.
