#!/bin/bash
# cloop.sh START PREFIX ROUNDS SECONDS STEP WEIGHTS : rounds of climbing, each from the last; log /tmp/pkmb/cloop.log
prev=$1; for r in $(seq 1 $3); do
  best=3; low=999
  for w in 1 2 3 4; do l=$(ssh -F $WORKERS worker$w 'cut -d" " -f1 /proc/loadavg' | cut -d. -f1); [ "$l" -lt "$low" ] && { low=$l; best=$w; }; done
  n=$(/tmp/pkmb/climb.sh $best $prev $2$r $4 --weights $6 --step $5 --run $((r+100)) | tr '\n' ' ')
  echo "$(date +%T) $2$r w$best load $low: $n | against $prev: $(/tmp/pkmb/vs.sh $2$r $1 12)" >> /tmp/pkmb/cloop.log
  prev=$2$r
done
