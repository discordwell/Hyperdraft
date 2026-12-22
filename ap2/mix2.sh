#!/bin/bash
cd /tmp/ap2; mkdir -p out/m2; N=~/wt/printed-mtg-2
(TREE=/tmp/ap2/snap SEED=68 timeout 500 python -u u2.py > out/m2/u68.txt 2>&1) &
(TREE=/tmp/ap2/old PYTHONHASHSEED=0 timeout 500 python count.py out/m2/old.jsonl 16-32 > out/m2/old.log 2>&1) &
(TREE=$N PYTHONHASHSEED=0 timeout 500 python count.py out/m2/new.jsonl 16-32 > out/m2/new.log 2>&1) &
wait
