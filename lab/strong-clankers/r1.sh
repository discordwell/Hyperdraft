#!/bin/bash
# r1.sh COPY LOG SCRIPT ARGS...   a lab script in a compiled copy on worker 1, output in LOG here
c=$1 log=$2 f=$3; shift 3; L=$HOME/lab/strong-clankers; cd $L/cc/$c
exec $LEAD/bin/far -w 1 -s $L/$f -s $L/pos.py -s $L/cn.py -s $L/gen1.jsonl -s $L/regret.py -s $L/regw.py -s $L/mix.py -s $L/ccal.py python -u $L/$f "$@" > $L/$log 2>&1
