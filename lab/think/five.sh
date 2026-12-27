#!/bin/bash
# five.sh <game> <model> <effort> <seed> <deck:foe ...>  : one match each, side by side
g=$1; m=$2; e=$3; s=$4; shift 4; cd ~/wt/door
for p in "$@"; do ~/venv/bin/python scripts/table/ai_series.py $g --deck "${p%%:*}" --foe "${p##*:}" --against hard --model $m --effort $e --matches 1 --seed $s --at http://127.0.0.1:8130 --out $LEAD/series 2>&1 | head -1 & s=$((s+1)); done; wait
