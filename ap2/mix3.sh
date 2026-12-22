#!/bin/bash
cd /tmp/ap2; mkdir -p out/m3; export PYTHONHASHSEED=0
(for r in 1 2; do TREE=/tmp/ap2/old python pace.py; done > out/m3/pace-old.txt 2>&1) &
(for r in 1 2; do TREE=~/wt/printed-mtg-2 python pace.py; done > out/m3/pace-new.txt 2>&1) &
(TREE=/tmp/ap2/snap timeout 400 python u4.py 0-60 out/m3/kept > out/m3/a.txt 2>&1) &
wait
