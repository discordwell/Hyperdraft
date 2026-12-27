#!/bin/bash
# duel.sh <first deal> <seconds> <out>: three at once
P=$(ls -d ~/tools/pypy/pypy3*/bin/pypy3 | head -1); [ -x "$P" ] || P=python; export PYTHONPATH=~/tools/pypy/site; cd ~/wt/cats
for i in 0 1 2; do nice -n 12 $P ~/lab/cats15/duel.py $1 $i/3 $2 $4 >> $3.$1.$i 2>> $3.err & done; wait
