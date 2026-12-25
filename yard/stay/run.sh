#!/bin/bash
# stay/run.sh "<scenario> ..." <shuffle>: each group of scenarios (joined by commas) waits for its own place.
cd "$(dirname "$0")/.."; mkdir -p /tmp/stay-skate-rows
for s in $1; do ~/bin/heavy nice -n 12 timeout 580 node stay/scen.ts $s $2 $(($2+1)) /tmp/stay-skate-rows/rows.jsonl >> /tmp/stay-skate-rows/log 2>&1; echo "$(date +%T) $s $2 done" >> /tmp/stay-skate-rows/log; done
