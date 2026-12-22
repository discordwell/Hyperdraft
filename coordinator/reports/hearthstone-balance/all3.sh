#!/bin/bash
# all3.sh LAB [LEVEL] [SECS] [EXTRA]   every pairing with the light Hard on machines 1, 3 and 4 at once, pooled
L=$(dirname $0); lv=${2:-hard:tries=30,lines=4,nodes=400}; s=${3:-480}; o=/tmp/hsb/$1; k=0
for w in 1 3 4; do timeout $((s + 90)) $L/c.sh $1 -w $w pairs $lv 14 4 $4 -cards off=$((k * 50)) max=$s > $o-$w.txt 2>&1 & k=$((k + 1)); done; wait
python3 $L/pool.py $o-?.txt
