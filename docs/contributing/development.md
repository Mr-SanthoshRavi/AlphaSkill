# Development Setup

**Purpose:** Set up a clean local environment for contributing to AlphaSkill.

## Prerequisites

- Node.js `>= 18.0.0` (zero `npm install` needed!)
- Git

## Steps

```bash
git clone https://github.com/Mr-SanthoshRavi/AlphaSkill.git
cd AlphaSkill
node scripts/verification/validate-skill.mjs
node --test evals/tests/*.test.mjs
node evals/run-evals.mjs
```

Optional: build the static documentation site preview locally with `node scripts/docs/build-site.mjs` (outputs to gitignored `_site/`).

## Related Documentation

- [Testing & Evals](testing.md) · [Pull Requests](pull-requests.md)
