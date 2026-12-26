# AlphaSkill Architecture

```mermaid
flowchart TD
    Prompt["User Prompt (Any Supported Language)"] --> Intent["Intent Engine (scripts/intent/extract-intent.mjs)"]
    Intent --> Skill["Canonical Skill (skills/alphaskill/SKILL.md)"]
    Skill --> Workflow["Selected Workflow (1 of 8)"]
    Skill --> Refs["Relevant References (on-demand)"]
    Skill --> Audit["Native Audit Suite (project, security, consistency, responsive, deps)"]
    Skill --> Adapters["Optional External Adapters (UA, REA, Craft, RTK, Headroom)"]
    Audit --> Tracker["Task Tracker (.alphaskill/tasks/<id>/)"]
    Adapters --> Tracker
    Tracker --> Verify["Verification Gate (PASS/FAIL/BLOCKED/NOT_VERIFIED)"]
    Verify -->|FAIL and round < 3| Repair["Root-Cause Repair"]
    Repair --> Verify
    Verify -->|PASS or round == 3 or BLOCKED| Report["Concise AlphaSkill Task Report"]
```

## Design Layers

1. **Discovery Layer (`adapters/`, `AGENTS.md`, `SKILL.md`)**: Minimal metadata loaded at agent session startup using the open Agent Skills format (`name` + `description` YAML frontmatter).
2. **Knowledge Layer (`skills/alphaskill/references/`, `workflows/`, `templates/`)**: Progressively loaded Markdown playbooks and structured YAML/JSON templates.
3. **Optional Integration Layer (`skills/alphaskill/integrations/`, `scripts/integrations/detect.mjs`)**: Capability detection, licensing notices, privacy controls, safe install docs, and zero-dependency native fallbacks.
4. **Execution Layer (`scripts/`)**: Zero-dependency Node.js ES modules performing deterministic inspection, extraction, redaction, benchmarking, validation, and reporting.
5. **Verification & QA Layer (`fixtures/`, `evals/`)**: Repeatable fixtures, `node --test` unit/integration tests, and an 8-category evaluation runner producing committed summary evidence.
6. **Distribution Layer (`installers/`)**: Safe project-local (default) and global installers, updaters, and uninstallers for Windows PowerShell and POSIX `sh`.

## Runtime State Layout (in Target Projects)

When installed into a target project, AlphaSkill initializes:

```text
.alphaskill/
├── project/      # Sanitized project profile (profile.json, profile.md)
├── tasks/        # Per-task requirements, plans, impact maps, verification.json, final-report.md
├── references/   # Optional cached design/site reference metadata (with source, date, license)
└── backups/      # Timestamped backups created prior to updates/reinstalls
```
