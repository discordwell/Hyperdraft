#!/bin/bash
# final.sh LAB ROUNDS FROM   every pairing with the served Hard on all four machines, round after round; pooled in /tmp/hsb/F$1.pool
L=$(dirname $0); for r in $(seq $3 $(($3 + $2 - 1))); do k=0; for w in 1 2 3 4; do timeout 640 $L/c.sh $1 -w $w pairs hard 14 4 -cards off=$((5000 + r * 80 + k * 20)) max=540 > /tmp/hsb/F$1-$r-$w.txt 2>&1 & k=$((k + 1)); done; wait; python3 $L/pool.py /tmp/hsb/F$1-*.txt > /tmp/hsb/F$1.pool; done
