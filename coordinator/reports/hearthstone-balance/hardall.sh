#!/bin/bash
# hardall.sh LAB ROUNDS   every pairing with the served Hard on machines 1, 3, 4; a round is 3 x 9 minutes at once; pooled so far
L=$(dirname $0); for r in $(seq 0 $(($2 - 1))); do k=0; for w in 1 3 4; do timeout 620 $L/c.sh $1 -w $w pairs hard 20 4 -cards off=$((1000 + r * 60 + k * 20)) max=530 > /tmp/hsb/H$1-$r-$w.txt 2>&1 & k=$((k + 1)); done; wait; python3 $L/pool.py /tmp/hsb/H$1-*.txt > /tmp/hsb/H$1.pool; done
