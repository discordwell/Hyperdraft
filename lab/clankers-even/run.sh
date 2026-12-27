#!/bin/bash
# run.sh NAME [cloud.py options]   plays on machine 2 with SNAP=folder of cc/; the rows come back to out/NAME.jsonl, what it says to out/NAME.txt. A new name for each run.
n=$1; shift; E=$LEAD/reports/even; L=~/lab/clankers-even; cd ~/wt/clankers-balance
$LEAD/bin/far -w 2 -s $E/cloud.py -s $E/${GAME:-clankers}.py -s $L/cc/${SNAP:-s0} $PICK -b $L/out/$n.jsonl env PYTHONHASHSEED=0 SNAP=${SNAP:-s0} bash -c "mkdir -p $L/out; python $E/cloud.py $E/${GAME:-clankers}.py $L/out/$n.jsonl $*" > $L/out/$n.txt 2>&1
