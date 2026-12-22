#!/bin/bash
# q.sh OUT N SECONDS PAIRS EFFORT [CHANGES] [WEIGHTS] : N one-slot jobs side by side
out=$1; n=$2; s=$3; p=$4; e=$5; shift 5; . ~/venv/bin/activate
for k in $(seq 0 $((n-1))); do ($LEAD/bin/slot python /tmp/pkm/exp.py /tmp/pkm/$out.$k.jsonl $s $k/$n "$p" $e "$@" > /tmp/pkm/$out.$k.err 2>&1 &); done
