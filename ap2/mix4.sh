#!/bin/bash
cd /tmp/ap2; mkdir -p out/m4; export PYTHONHASHSEED=0
(TREE=/tmp/ap2/old python pace2.py out/m4/p-old > out/m4/old.txt 2>&1) &
(TREE=~/wt/printed-mtg-2 python pace2.py out/m4/p-new > out/m4/new.txt 2>&1) &
wait; cat out/m4/*.txt
