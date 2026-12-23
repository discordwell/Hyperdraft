#!/bin/bash
# cloud.sh NAME ARGS..   cloud.py with kindling.py on machine 3; the rows come back to /tmp/kineven/out/NAME.jsonl (a name once)
n=$1; shift; E=$LEAD/reports/even; cd /tmp/kineven
$LEAD/bin/far -w 3 -s $E/cloud.py -s $E/kindling.py -s /tmp/kineven/snap/${SNAP:-k0} $PICK -b /tmp/kineven/out/$n.jsonl env PYTHONHASHSEED=0 SNAP=${SNAP:-k0} python $E/cloud.py $E/kindling.py /tmp/kineven/out/$n.jsonl "$@" > out/$n.txt 2>&1
