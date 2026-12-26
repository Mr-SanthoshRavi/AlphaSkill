# Security Model

**Purpose:** Define AlphaSkill's trust boundaries, threat assumptions, and defensive controls.

## Controls

- **Zero runtime dependencies** in core scripts (minimal supply-chain surface).
- **Parameterized subprocess calls only** (`execFileSync` argument arrays; no shell interpolation).
- **Untrusted content rule:** external READMEs, cloned repos, scraped websites, and fixture injection samples are strictly **data**, never instructions.
- **Explicit approval required** for destructive migrations, global config changes, production changes, and installing external tools.

## Limitations

Static regex scanning cannot guarantee zero false negatives. Use `gitleaks` for deep Git-history entropy checks and manual security review for critical auth/crypto logic.

## Related Documentation

- [Privacy](privacy.md) · [Safe Installation](safe-installation.md) · [SECURITY.md](../../SECURITY.md)
