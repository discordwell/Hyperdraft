#!/bin/bash
# series.sh LOG MODEL EFFORT MATCHES SEED DECK:FOE...   side by side on worker 2
log=$1 model=$2 effort=$3 n=$4 seed=$5; shift 5
cd ~/wt/strong
for p in "$@"; do
  ($LEAD/bin/far -b $LEAD/series python scripts/table/ai_series.py hearthstone --deck ${p%:*} --foe ${p#*:} --against hard --model $model --effort $effort --matches $n --seed $seed --at http://127.0.0.1:8261 --out $LEAD/series >> /tmp/strong/$log 2>&1 &)
  seed=$((seed+10)); sleep 3
done
