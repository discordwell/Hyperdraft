#!/bin/bash
# cloud.sh NAME ARGS..   runs cloud.py for Pokémon on machine 3; the rows come back to out/NAME.jsonl. A new name for each run, --secs 1380 at most.
n=$1; shift; E=$LEAD/reports/even; L=~/lab/pokemon-even; mkdir -p $L/go; cd $L/go
$LEAD/bin/far -w 3 -s $E/cloud.py -s $E/pokemon.py -s $L/snap/${SNAP:-g0} $PICK -b $L/out/$n.jsonl bash -c "mkdir -p $L/out; PYTHONHASHSEED=0 SNAP=${SNAP:-g0} python $E/cloud.py $E/pokemon.py $L/out/$n.jsonl $*" > $L/out/$n.txt 2>&1
