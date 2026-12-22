#!/bin/bash
# qp.sh name mind rules games jobs [only]
S=/tmp/ygo/snap/$(date +%s%N); mkdir -p $S; cp -r ~/wt/yugioh/src $S/
for j in $(seq 1 $5); do (cd $S; . ~/venv/bin/activate; PYTHONPATH=. PYTHONDONTWRITEBYTECODE=1 setsid $LEAD/bin/slot python /tmp/ygo/pair.py "$1" "$2" "$3" $4 $((j*1000)) $6 > /tmp/ygo/log.P_$1.$j 2>&1 &); done
