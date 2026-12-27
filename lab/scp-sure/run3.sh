#!/bin/bash
# run3.sh TREE FASTER SCRIPT OUT args...   three processes of a script, the first two arguments a range of 1000 from START
T=$1 F=$2 DIR=$3 SECS=$4; shift 4
cd $HOME/lab/scp-sure; export TREE=$T FASTER=$F PYTHONHASHSEED=0
for i in 0 1 2; do python gen.py $((i*1000)) $((i*1000+1000)) $DIR $SECS "$@" > $DIR.$i.log 2>&1 & done; wait; tail -qn 1 $DIR.?.log
