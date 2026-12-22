#!/usr/bin/env bash
set -euo pipefail
echo ">> [3/6] Staging"
find "${TMPDIR:-/tmp}" -maxdepth 2 -path '*/tmp.*/DEPLOYED_SHA' -mmin +240 2>/dev/null \
    | while read -r OLD; do echo "would remove $(dirname "${OLD}")"; done
echo "went on"
