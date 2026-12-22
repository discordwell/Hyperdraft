#!/bin/bash
# takes tasks (one command a line) from /tmp/ygo/tasks until none has come for a minute
. ~/venv/bin/activate; export PYTHONDONTWRITEBYTECODE=1
idle=0
while [ $idle -lt 60 ]; do
  line=$(flock /tmp/ygo/tasks.lock bash -c 'head -1 /tmp/ygo/tasks; sed -i 1d /tmp/ygo/tasks')
  if [ -z "$line" ]; then sleep 2; idle=$((idle + 2)); continue; fi
  idle=0
  bash -c "$line" >> /tmp/ygo/worker.log 2>&1
done
