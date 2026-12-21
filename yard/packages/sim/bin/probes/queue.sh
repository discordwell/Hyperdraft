#!/bin/bash
# Runs each line of JOBS as one command in yard/, at most W at once (player-agents U0 probes, 2026-12-21). Every job
# writes its own resumable output, so running the same JOBS again finishes what a dropped run left.
#
#   bash packages/sim/bin/probes/queue.sh JOBS [W]
set -u
jobs_file=$1
w=${2:-4}
while IFS= read -r line; do
  [ -z "$line" ] && continue
  case "$line" in \#*) continue ;; esac
  while [ "$(jobs -rp | wc -l)" -ge "$w" ]; do wait -n; done
  bash -c "$line" < /dev/null &
done < "$jobs_file"
wait
echo "queue $jobs_file done"
