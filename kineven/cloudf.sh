#!/bin/bash
n=$1; shift; E=$LEAD/reports/even; cd /tmp/kineven
$LEAD/bin/far -w 3 -s $E/cloud.py -s $E/kindling.py -s /tmp/kineven/kinfacts.py -s /tmp/kineven/snap/${SNAP:-k0} $PICK -b /tmp/kineven/out/$n.jsonl env SET=${SET:-} PYTHONHASHSEED=0 SNAP=${SNAP:-k0} python $E/cloud.py /tmp/kineven/kinfacts.py /tmp/kineven/out/$n.jsonl "$@" > out/$n.txt 2>&1
