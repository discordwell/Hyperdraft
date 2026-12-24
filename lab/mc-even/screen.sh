#!/bin/bash
# screen.sh TAG LEVEL SEED N PAIRS MOD...   each list in turn, N matches a pairing; out/TAG_MOD
cd ~/lab/mc-even; t=$1 l=$2 s=$3; export MCROOT=$PWD/cc/base MIN=$4 MAX=$4; p=$5; shift 5
for m in "$@"; do nice -n 5 python lab.py play ${t}_$m 1800 4 $s $p $m $l; done
