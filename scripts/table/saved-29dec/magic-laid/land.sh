#!/bin/bash
# lands, and tries again where somebody else was a moment quicker
. ~/venv/bin/activate; cd "$(dirname "$0")/../.."
for _ in 1 2 3 4; do out=$(scripts/table/lead/land.sh 2>&1); echo "$out" | tail -3; grep -q '^landed' <<< "$out" && exit 0; grep -q 'fetch first\|non-fast-forward' <<< "$out" || exit 1; done; exit 1
