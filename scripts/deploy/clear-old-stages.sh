#!/usr/bin/env bash
# clear-old-stages.sh [DIR]   A deploy stages a whole copy of the repository in the temporary folder. One cut short by a
# crash or a reset leaves its copy behind (two of 4 GB filled a disk, 2026-12-22): those four hours old are taken away.
# It is never a reason to stop a deploy: other programs' folders come and go under the search, and some cannot be read.
set -uo pipefail
find "${1:-${TMPDIR:-/tmp}}" -maxdepth 2 -path '*/tmp.*/DEPLOYED_SHA' -mmin +240 2>/dev/null \
  | while read -r OLD; do rm -rf "$(dirname "${OLD}")"; done
exit 0
