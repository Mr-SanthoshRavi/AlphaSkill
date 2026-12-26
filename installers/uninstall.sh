#!/bin/sh
set -eu

TARGET_PROJECT="$(pwd)"
AGENT="all"
GLOBAL=0
REMOVE_RUNTIME=0
DRY_RUN=0

while [ $# -gt 0 ]; do
  case "$1" in
    --target) TARGET_PROJECT="$2"; shift 2 ;;
    --agent) AGENT="$2"; shift 2 ;;
    --global) GLOBAL=1; shift ;;
    --remove-runtime-data) REMOVE_RUNTIME=1; shift ;;
    --dry-run) DRY_RUN=1; shift ;;
    *) echo "Unknown flag: $1" >&2; exit 1 ;;
  esac
done

BASE_TARGET="$([ "$GLOBAL" -eq 1 ] && echo "$HOME" || (CDPATH= cd -- "$TARGET_PROJECT" && pwd))"

remove_skill_dir() {
  dir="$1"
  if [ ! -d "$dir" ]; then
    echo "[SKIP] Not present: $dir"
    return
  fi
  if [ ! -f "$dir/SKILL.md" ] || ! grep -q "name:[[:space:]]*alphaskill" "$dir/SKILL.md"; then
    echo "[WARN] Skipping $dir (missing SKILL.md or does not identify as alphaskill)" >&2
    return
  fi
  if [ "$DRY_RUN" -eq 1 ]; then
    echo "[DRY-RUN] Remove: $dir"
  else
    rm -rf "$dir"
    echo "[OK] Removed: $dir"
  fi
}

if [ "$AGENT" = "antigravity" ] || [ "$AGENT" = "codex" ] || [ "$AGENT" = "all" ]; then
  if [ "$GLOBAL" -eq 1 ]; then
    if [ "$AGENT" = "antigravity" ] || [ "$AGENT" = "all" ]; then
      remove_skill_dir "$HOME/.gemini/config/skills/alphaskill"
    fi
    if [ "$AGENT" = "codex" ] || [ "$AGENT" = "all" ]; then
      remove_skill_dir "$HOME/.agents/skills/alphaskill"
    fi
  else
    remove_skill_dir "$BASE_TARGET/.agents/skills/alphaskill"
  fi
fi

if [ "$AGENT" = "claude-code" ] || [ "$AGENT" = "all" ]; then
  if [ "$GLOBAL" -eq 1 ]; then
    remove_skill_dir "$HOME/.claude/skills/alphaskill"
  else
    remove_skill_dir "$BASE_TARGET/.claude/skills/alphaskill"
  fi
fi

if [ "$AGENT" = "generic" ]; then
  remove_skill_dir "$BASE_TARGET/.alphaskill/skill"
fi

# Strip AlphaSkill marker blocks only (never delete unrelated user content in AGENTS.md / CLAUDE.md)
if [ "$GLOBAL" -eq 0 ]; then
  for file_name in AGENTS.md CLAUDE.md; do
    bp="$BASE_TARGET/$file_name"
    if [ -f "$bp" ] && grep -q "<!-- ALPHASKILL:START -->" "$bp"; then
      if [ "$DRY_RUN" -eq 1 ]; then
        echo "[DRY-RUN] Strip AlphaSkill marker block from $bp"
      else
        awk '
          /<!-- ALPHASKILL:START -->/ { in_block = 1; next }
          /<!-- ALPHASKILL:END -->/ { in_block = 0; next }
          !in_block { print }
        ' "$bp" > "$bp.tmp"
        if [ -z "$(tr -d '[:space:]' < "$bp.tmp")" ]; then
          rm -f "$bp" "$bp.tmp"
        else
          mv "$bp.tmp" "$bp"
        fi
        echo "[OK] Removed AlphaSkill marker block from $bp"
      fi
    fi
  done
fi

if [ "$REMOVE_RUNTIME" -eq 1 ] && [ "$GLOBAL" -eq 0 ] && [ -d "$BASE_TARGET/.alphaskill" ]; then
  if [ "$DRY_RUN" -eq 1 ]; then
    echo "[DRY-RUN] Remove runtime data: $BASE_TARGET/.alphaskill"
  else
    rm -rf "$BASE_TARGET/.alphaskill"
    echo "[OK] Removed runtime data: $BASE_TARGET/.alphaskill"
  fi
else
  echo "Runtime data (.alphaskill/) preserved. Pass --remove-runtime-data to delete it."
fi
