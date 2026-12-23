#!/bin/bash
# go.sh NAME ARGS..   cloud.py with even/hearthstone.py on machine 2 (four processes); the rows come back to out/NAME.jsonl. SNAP=which compiled copy
n=$1; shift; E=$LEAD/reports/even; L=~/lab/nine-even; cd $L/go
$LEAD/bin/far -w 2 -s $E/cloud.py -s $E/hearthstone.py -s $L/snap/${SNAP:-e0} $PICK ${CHOICES:+-s $CHOICES} -b $L/out/$n.jsonl env PYTHONHASHSEED=0 SNAP=${SNAP:-e0} CHOICES=$CHOICES NUMBERS="$NUMBERS" bash -c "mkdir -p $L/out; nice -n 10 python $E/cloud.py $E/hearthstone.py $L/out/$n.jsonl $*" > $L/out/$n.txt 2>&1
