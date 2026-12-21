#!/bin/bash
# Runs each line of JOBS as one command in yard/, while fewer than W probe processes of this checkout run, counting
# those another queue started (player-agents U0 probes, 2026-12-21). Every job writes its own resumable output, so
# running the same JOBS again finishes what a dropped run left.
#
#   bash packages/sim/bin/probes/queue.sh JOBS [W]
set -u
jobs_file=$1
w=${2:-4}
running() { pgrep -fc "^node packages/sim/bin/probes/" || true; }
while IFS= read -r line; do
  [ -z "$line" ] && continue
  case "$line" in \#*) continue ;; esac
  while [ "$(running)" -ge "$w" ]; do sleep 5; done
  bash -c "exec $line" < /dev/null &
  sleep 2
done < "$jobs_file"
wait
echo "queue $jobs_file done"
