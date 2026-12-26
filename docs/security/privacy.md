# Privacy

**Purpose:** Document what data AlphaSkill reads, writes, and never transmits.

- **Network activity:** `0` outbound requests in core scripts and installers.
- **Telemetry / analytics:** **None**.
- **Redaction:** secrets `< 20` chars -> `[REDACTED]`; longer -> `xxx****[len:N]`; phones -> `***-***-XXXX`; emails -> `***@***.tld`.
- **`.env*` handling:** presence warning only (`[FILE_PRESENT]`); contents are never read into scan output or `.alphaskill/project/`.
- **Optional external tools:** upstream Headroom sends a minimal anonymous usage beacon unless `HEADROOM_OFFLINE=1` is set — documented in [Headroom Guide](../integrations/headroom.md).

## Related Documentation

- [Security Model](security-model.md) · [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md)
