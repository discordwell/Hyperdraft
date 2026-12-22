#!/bin/bash
# cloud.sh NAME ARGS..   cloud.py with finance.py on machine 1; the rows come back to /tmp/fineven/out/NAME.jsonl (a name once)
n=$1; shift; E=$LEAD/reports/even; cd /tmp/fineven
$LEAD/bin/far -w 1 -s $E/cloud.py -s $E/finance.py -s /tmp/fineven/snap/${SNAP:-e0} $PICK -b /tmp/fineven/out/$n.jsonl env PYTHONHASHSEED=0 SNAP=${SNAP:-e0} python $E/cloud.py $E/finance.py /tmp/fineven/out/$n.jsonl "$@" > out/$n.txt 2>&1
