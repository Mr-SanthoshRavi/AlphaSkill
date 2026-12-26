# Architecture Overview

**Purpose:** Summarize AlphaSkill's modular progressive-disclosure layers and execution engines.

![AlphaSkill system architecture diagram](../../assets/diagrams/architecture.svg)

## Layers

1. **Discovery (`SKILL.md`, `adapters/`):** Lightweight YAML frontmatter indexed at agent startup (`96` lines).
2. **Knowledge (`references/`, `workflows/`, `templates/`):** Loaded on demand per task.
3. **Execution (`scripts/`):** Zero-dependency Node.js (`>= 18`) ES modules.
4. **Optional Integrations (`integrations/`):** Detected dynamically; never bundled.
5. **QA & Distribution (`fixtures/`, `evals/`, `installers/`):** Repeatable tests and safe cross-platform installers.

## Related Documentation

- [Project Intelligence](project-intelligence.md) · [Resource Intelligence](resource-intelligence.md) · [Implementation Loop](implementation-loop.md) · [Verification Engine](verification-engine.md)
