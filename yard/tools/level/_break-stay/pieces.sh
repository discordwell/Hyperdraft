#!/bin/bash
# pieces.sh JOBS OUT N: runs a batch on the worker in N pieces of under five minutes, each waiting for its own place.
cd "$(dirname "$0")/../../.." || exit 1
source ~/w/bin/env.sh 2>/dev/null
for i in $(seq "$3"); do
  FIXED=yes on.sh "timeout 290 nice -n 12 bash tools/level/_break-stay/batch.sh $1 $2"
  echo "piece $i done $(date -u +%H:%M)"
done
