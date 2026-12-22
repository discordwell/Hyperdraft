#!/bin/bash
# q.sh name row pairs jobs   -> jobs processes of pairs pairs each, one slot each, from a snapshot of the tree as it is now
S=/tmp/ygo/snap/$(date +%s%N); mkdir -p $S; cp -r ~/wt/yugioh/src $S/
for j in $(seq 1 $4); do (cd $S; . ~/venv/bin/activate; PYTHONPATH=. PYTHONDONTWRITEBYTECODE=1 setsid $LEAD/bin/slot python /tmp/ygo/exp.py "$1" "$2" $3 $((j*1000)) > /tmp/ygo/log.$1.$j 2>&1 &); done
