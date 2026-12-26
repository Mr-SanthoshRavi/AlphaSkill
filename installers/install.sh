#!/bin/sh
set -eu

# AlphaSkill POSIX installer (macOS / Linux)
# Project-local default; --global optional; --dry-run supported.

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
REPO_ROOT="$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)"
SKILL_SOURCE="$REPO_ROOT/skills/alphaskill"
SCRIPTS_SOURCE="$REPO_ROOT/scripts"
ADAPTERS_SOURCE="$REPO_ROOT/adapters"

TARGET_PROJECT="$(pwd)"
AGENT="all"
GLOBAL=0
BOOTSTRAP=0
DRY_RUN=0
FORCE=0

while [ $# -gt 0 ]; do
  case "$1" in
    --target) TARGET_PROJECT="$2"; shift 2 ;;
    --agent) AGENT="$2"; shift 2 ;;
    --global) GLOBAL=1; shift ;;
    --bootstrap) BOOTSTRAP=1; shift ;;
    --dry-run) DRY_RUN=1; shift ;;
    --force) FORCE=1; shift ;;
    -h|--help)
      echo "Usage: install.sh [--target DIR] [--agent all|antigravity|codex|claude-code|generic] [--global] [--bootstrap] [--dry-run] [--force]"
      exit 0
      ;;
    *) echo "Unknown flag: $1" >&2; exit 1 ;;
  esac
done

case "$AGENT" in
  all|antigravity|codex|claude-code|generic) ;;
  *) echo "Invalid --agent value: $AGENT" >&2; exit 1 ;;
esac

if [ ! -f "$SKILL_SOURCE/SKILL.md" ]; then
  echo "AlphaSkill SKILL.md not found at $SKILL_SOURCE" >&2
  exit 1
fi

if [ "$GLOBAL" -eq 1 ]; then
  BASE_TARGET="$HOME"
else
  BASE_TARGET="$(CDPATH= cd -- "$TARGET_PROJECT" && pwd)"
fi

TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
RUNTIME_ROOT="$BASE_TARGET/.alphaskill"
BACKUP_ROOT="$RUNTIME_ROOT/backups/$TIMESTAMP"

install_one() {
  label="$1"
  dest="$2"
  bootstrap_file="$3"
  snippet_file="$4"

  had_backup=0
  saved_backup=""
  if [ -d "$dest" ]; then
    if [ -f "$dest/SKILL.md" ] && grep -q "name:[[:space:]]*alphaskill" "$dest/SKILL.md"; then
      :
    elif [ "$FORCE" -ne 1 ]; then
      echo "Refusing to overwrite unrelated directory: $dest (use --force after reviewing)" >&2
      exit 1
    fi
    if [ "$DRY_RUN" -eq 1 ]; then
      echo "[DRY-RUN] Backup $dest -> $BACKUP_ROOT/$label"
    else
      mkdir -p "$BACKUP_ROOT/$label"
      cp -R "$dest" "$BACKUP_ROOT/$label/"
      saved_backup="$BACKUP_ROOT/$label/$(basename -- "$dest")"
      had_backup=1
      rm -rf "$dest"
    fi
  fi

  if [ "$DRY_RUN" -eq 1 ]; then
    echo "[DRY-RUN] Install $label: $SKILL_SOURCE -> $dest"
  else
    if ! (mkdir -p "$dest/scripts" && cp -R "$SKILL_SOURCE/." "$dest/" && cp -R "$SCRIPTS_SOURCE/." "$dest/scripts/"); then
      if [ "$had_backup" -eq 1 ] && [ -d "$saved_backup" ]; then
        rm -rf "$dest"
        mkdir -p "$(dirname -- "$dest")"
        cp -R "$saved_backup" "$dest"
        echo "[WARN] Restored backup of $label after install failure." >&2
      fi
      exit 1
    fi
    printf '{\n  "name": "alphaskill",\n  "version": "1.0.0",\n  "agent": "%s",\n  "mode": "%s"\n}\n' \
      "$label" "$([ "$GLOBAL" -eq 1 ] && echo global || echo local)" > "$dest/.alphaskill-install.json"
    echo "[OK] Installed $label -> $dest"
  fi

  if [ "$BOOTSTRAP" -eq 1 ] && [ -n "$bootstrap_file" ] && [ -f "$snippet_file" ]; then
    bp="$BASE_TARGET/$bootstrap_file"
    if [ "$DRY_RUN" -eq 1 ]; then
      echo "[DRY-RUN] Update bootstrap markers in $bp"
    else
      if [ -f "$bp" ] && grep -q "<!-- ALPHASKILL:START -->" "$bp"; then
        awk -v snippet_file="$snippet_file" '
          BEGIN { in_block = 0; while ((getline line < snippet_file) > 0) snippet = snippet (snippet == "" ? "" : "\n") line; close(snippet_file) }
          /<!-- ALPHASKILL:START -->/ { print snippet; in_block = 1; next }
          /<!-- ALPHASKILL:END -->/ { in_block = 0; next }
          !in_block { print }
        ' "$bp" > "$bp.tmp" && mv "$bp.tmp" "$bp"
        echo "[OK] Updated AlphaSkill bootstrap markers in $bp"
      else
        {
          if [ -f "$bp" ]; then cat "$bp"; printf '\n\n'; fi
          cat "$snippet_file"
          printf '\n'
        } > "$bp.tmp" && mv "$bp.tmp" "$bp"
        echo "[OK] Added AlphaSkill bootstrap markers to $bp"
      fi
    fi
  fi
}

echo "AlphaSkill Installer (v1.0.0) | mode=$([ "$GLOBAL" -eq 1 ] && echo global || echo local) | target=$BASE_TARGET | agent=$AGENT | dry-run=$DRY_RUN"

if [ "$GLOBAL" -eq 0 ]; then
  for sub in project tasks references backups; do
    if [ "$DRY_RUN" -eq 1 ]; then
      echo "[DRY-RUN] Ensure dir: $RUNTIME_ROOT/$sub"
    else
      mkdir -p "$RUNTIME_ROOT/$sub"
    fi
  done
fi

if [ "$AGENT" = "antigravity" ] || [ "$AGENT" = "codex" ] || [ "$AGENT" = "all" ]; then
  if [ "$GLOBAL" -eq 1 ]; then
    if [ "$AGENT" = "antigravity" ] || [ "$AGENT" = "all" ]; then
      install_one "antigravity-global" "$HOME/.gemini/config/skills/alphaskill" "" ""
    fi
    if [ "$AGENT" = "codex" ] || [ "$AGENT" = "all" ]; then
      install_one "codex-global" "$HOME/.agents/skills/alphaskill" "" ""
    fi
  else
    install_one "agents-shared" "$BASE_TARGET/.agents/skills/alphaskill" "AGENTS.md" "$ADAPTERS_SOURCE/antigravity/AGENTS.snippet.md"
  fi
fi

if [ "$AGENT" = "claude-code" ] || [ "$AGENT" = "all" ]; then
  if [ "$GLOBAL" -eq 1 ]; then
    install_one "claude-code" "$HOME/.claude/skills/alphaskill" "" ""
  else
    install_one "claude-code" "$BASE_TARGET/.claude/skills/alphaskill" "CLAUDE.md" "$ADAPTERS_SOURCE/claude-code/CLAUDE.snippet.md"
  fi
fi

if [ "$AGENT" = "generic" ]; then
  install_one "generic" "$BASE_TARGET/.alphaskill/skill" "" "$ADAPTERS_SOURCE/generic-agent/BOOTSTRAP.snippet.md"
fi

if [ "$DRY_RUN" -eq 0 ] && [ "$GLOBAL" -eq 0 ] && command -v node >/dev/null 2>&1; then
  node "$SCRIPTS_SOURCE/installation/verify-install.mjs" --target "$BASE_TARGET" --agent "$AGENT"
fi

echo "AlphaSkill install complete. Optional external tools were NOT automatically installed."
