#!/bin/sh
# Wait until no other image batch is running (the three style drafts share the owner's image tool), then run one.
#   run_batch.sh <jobs.json>     logs to <jobs>.log beside the jobs file
set -u
G=$(cd "$(dirname "$0")/../../../../.." && pwd)
JOBS=$1
LOG="${JOBS%.json}.log"
while pgrep -f "codex_image.py (batch|gen)" >/dev/null; do sleep 15; done
echo "start $(date -u +%FT%TZ)" >>"$LOG"
python3 "$G/yard/tools/art/codex_image.py" batch "$JOBS" -j 3 >>"$LOG" 2>&1
echo "exit $? $(date -u +%FT%TZ)" >>"$LOG"
