#!/bin/sh
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
echo "AlphaSkill Update (preserves .alphaskill/project and .alphaskill/tasks; creates backup)"
exec sh "$SCRIPT_DIR/install.sh" "$@"
