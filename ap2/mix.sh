#!/bin/bash
cd /tmp/ap2; mkdir -p out/m1
(TREE=/tmp/ap2/snap SEED=66 timeout 300 python u2.py > out/m1/u66.txt 2>&1; TREE=/tmp/ap2/snap SEED=112 timeout 300 python u2.py > out/m1/u112.txt 2>&1) &
(TREE=/tmp/ap2/old nice python count.py out/m1/old0.jsonl 0-16 > out/m1/old0.log 2>&1) &
(TREE=/tmp/ap2/old nice python count.py out/m1/old1.jsonl 16-32 > out/m1/old1.log 2>&1) &
wait
