#!/bin/bash
# until.sh NAME ARGS...   the same count again, piece by piece, until nothing is left; rows/NAME.jsonl, what it said in scripts/own/rows/log/NAME
cd "$(dirname "$0")/../.."; name=$1; shift
for i in $(seq 1 30); do
  HEAVY_LONG=1 ~/coordinator/bin/away "scripts/own/run.sh scripts/own/rows/$name.jsonl $* --minutes 8" >> scripts/own/rows/log/$name 2>&1
  tail -1 scripts/own/rows/log/$name | grep -q ' 0 left' && break
done
