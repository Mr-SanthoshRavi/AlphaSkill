# Communication & Reporting

Keep user-facing responses crisp, honest, structured, and in the user's preferred language.

## Principles

1. **Lead with outcomes**, not internal monologue or exhaustive tool dumps.
2. **Use explicit status words**: `VERIFIED`, `PARTIAL`, `FAIL`, `BLOCKED`, `NOT_VERIFIED`. Never imply unrun checks succeeded.
3. **Preserve the user's language** (Tamil, Tanglish, English, Chinese, Hindi, Telugu, Malayalam, etc.) while keeping code identifiers, file paths, commands, and status enums exact.
4. **Report limitations and remaining risks concretely**: what failed or could not run, root cause, what was repaired, what remains, and exact user action needed.
5. **Redact sensitive data**: never print live API keys, passwords, tokens, or private PII.
6. **Respect progress boundaries**: ask questions only when essential (ambiguity affecting correctness, destructive/privileged action, missing private file, exhausted 3-round repair budget).

## Standard Final Report Shape

Use [`../templates/final-report.md`](../templates/final-report.md) or generate via:

```bash
node scripts/verification/report.mjs --task .alphaskill/tasks/<task-id>
```

Keep reports scannable: task title, per-requirement statuses, verification checks matrix, files modified count, remaining issues/limitations, and overall status.
