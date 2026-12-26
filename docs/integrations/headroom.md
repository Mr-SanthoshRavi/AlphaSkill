# Integration Guide: Headroom

**Purpose:** Compress tool outputs, JSON payloads, logs, file reads, and RAG results via Python library, loopback proxy (`:8787`), wrapper, or MCP.

- **Repository:** https://github.com/headroomlabs-ai/headroom · **PyPI Checked:** `headroom-ai` `0.46.0` (2026-12-26)
- **License:** Apache-2.0
- **Optional:** Yes · **Local Status:** `NOT_INSTALLED` (`NOT_VERIFIED` live)

## Prerequisites & Privacy

- Python environment (`pip install headroom-ai` or `headroom-ai[proxy]`)
- **Strict offline/privacy mode:** set `HEADROOM_OFFLINE=1` to block update checks, downloads, and upstream's anonymous usage beacon.
- Proxy binds `127.0.0.1:8787` by default; never expose publicly without auth.

## Troubleshooting

Antigravity is not listed as a first-class `headroom wrap` target in docs checked 2026-12-26 — verify independently. See [Canonical Adapter README](../../skills/alphaskill/integrations/headroom/README.md).

## Related Documentation

- [RTK Guide](rtk.md) · [Privacy](../security/privacy.md)
