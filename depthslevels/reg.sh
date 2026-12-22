#!/bin/bash
# reg.sh NAME TREE VARIANT MAX SPEC [PAIRS]: SPEC on both sides, seed 5150 (the same deals for every spec)
cd /tmp/depthslevels; . ~/venv/bin/activate; nice -n 10 python pairs.py $2 $3 ${T:-300} ${P:-4} ${SEED:-5150} out/$1.jsonl --a "$5" --max $4 ${6:+--pairs $6} > log/$1.log 2>&1; python an.py out/$1.jsonl > log/$1.txt; echo "== $1 $5"; cat log/$1.txt
