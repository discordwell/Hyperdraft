#!/bin/bash
# go.sh NAME ARGS..   catscloud.py on machine 2; the rows come back to out/NAME.jsonl (and out/NAME.facts)
n=$1; shift; E=$LEAD/reports/even; L=~/lab/cats-even; mkdir -p $L/out; cd ~/wt/cats-balance
$LEAD/bin/far -w 2 -s $E/cloud.py -s $E/cats.py -s $E/catscloud.py -s $L/lab.h -s $L/match.cpp $PICK -b $L/out/$n.jsonl -b $L/out/$n.facts bash -c "mkdir -p $L/out; nice -n 10 python $E/catscloud.py $L/out/$n.jsonl $*" > $L/out/$n.txt 2>&1
