#!/bin/bash
# both.sh ACT FROM TO "names" fights : one place, two arms of each, side by side in twos; rows in /tmp/try-stay/rows.jsonl
cd "$(dirname "$0")/.."; mkdir -p /tmp/try-stay; export DOORS=stay/doors.jsonl DACT=$1 FIGHTS=$5
for n in $4; do nice -n 12 timeout 280 node stay/scen.ts $n $2 $3 /tmp/try-stay/rows.jsonl >> /tmp/try-stay/log 2>&1 & done; wait
