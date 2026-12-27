#!/bin/bash
# real.sh NAME SECS SEED PROCS [PAIRS]   the game's own Python Hard, on PyPy, machine 2
n=$1; shift; L=~/lab/cats-even; cd ~/wt/cats-balance
$LEAD/bin/far -w 2 -s $L/real.py -b $L/out/$n.jsonl bash -c "mkdir -p $L/out; PYTHONPATH=~/tools/pypy/site nice -n 10 ~/tools/pypy/pypy3*/bin/pypy3 $L/real.py $L/out/$n.jsonl $*" > $L/out/$n.txt 2>&1
