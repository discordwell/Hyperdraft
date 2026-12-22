#!/bin/bash
# d.sh OUT N SECONDS X Y : duel on N one-slot jobs
out=$1; n=$2; s=$3; shift 3; . ~/venv/bin/activate
for k in $(seq 0 $((n-1))); do ($LEAD/bin/slot python /tmp/pkm/duel.py /tmp/pkm/$out.$k.jsonl $s $k/$n "$@" > /tmp/pkm/$out.$k.err 2>&1 &); done
