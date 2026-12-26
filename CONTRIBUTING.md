# Contributing to AlphaSkill

Thank you for helping improve AlphaSkill! First-time contributors are very welcome.

## Guiding Principles

1. **Zero runtime dependencies** in `scripts/` and `evals/` (pure Node.js `>= 18` stdlib).
2. **Progressive disclosure:** keep `skills/alphaskill/SKILL.md` concise; put deep guidance inside `references/` or `workflows/`.
3. **Honesty over hype:** never fabricate tool outputs, benchmark savings, stars, licenses, or version numbers. Mark unrun checks `NOT_VERIFIED`.
4. **Security first:** never commit real secrets, tokens, private local paths, or personal data. Never pipe remote scripts into shells.
5. **Cross-platform compatibility:** keep PowerShell scripts compatible with Windows PowerShell `5.1` and `7+`, and shell scripts POSIX `sh`-compatible.

## Quick Contributor Setup

```bash
git clone https://github.com/Mr-SanthoshRavi/AlphaSkill.git
cd AlphaSkill
node scripts/verification/validate-skill.mjs
node --test evals/tests/*.test.mjs
node evals/run-evals.mjs
```

See [Development](docs/contributing/development.md), [Testing](docs/contributing/testing.md), and [Pull Requests](docs/contributing/pull-requests.md).

## Documentation Contributions

- Use clear headings, copyable commands, and honest `Verified` / `NOT_VERIFIED` labels.
- Keep internal links relative and run `node scripts/verification/validate-skill.mjs` to catch broken links or image paths.
- Update [docs/index.md](docs/index.md) when adding a new guide.

## Changelog Policy

AlphaSkill follows [Semantic Versioning](https://semver.org/). Every user-visible feature, fix, breaking change, or security patch gets an entry under `[Unreleased]` in [CHANGELOG.md](CHANGELOG.md).

## Community Standards

Participation is governed by our [Code of Conduct](CODE_OF_CONDUCT.md).
