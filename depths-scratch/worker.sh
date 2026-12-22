#!/bin/bash
# Runs the jobs in jobs/ one after another in one slot; leaves when none has come for 60 s, and queues its successor.
cd /tmp/depths-scratch
exec 7> /tmp/depths-scratch/w1; flock -n 7 || { exec 7> /tmp/depths-scratch/w2; flock -n 7 || exit 0; }  # two at a time
idle=0
while [ $idle -lt 60 ]; do
  job=$(ls jobs/*.job 2>/dev/null | head -1)
  if [ -z "$job" ]; then sleep 2; idle=$((idle+2)); continue; fi
  mv "$job" "$job.$$" 2>/dev/null || continue
  idle=0
  timeout 900 bash "$job.$$"; rm -f "$job.$$"
done
[ -f stop ] || (setsid nohup $LEAD/bin/slot /tmp/depths-scratch/worker.sh >/dev/null 2>&1 7>&- &)
