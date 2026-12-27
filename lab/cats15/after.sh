#!/bin/bash
# after.sh <games> <looks> <out> [nodoctor|nolandlord]: after.py in three parts at once
P=$(ls -d ~/tools/pypy/pypy3*/bin/pypy3 | head -1); [ -x "$P" ] || P=python; export PYTHONPATH=~/tools/pypy/site; cd ~/wt/cats
for i in 0 1 2; do timeout 590 nice -n 12 $P ~/lab/cats15/after.py $1 $2 $i/3 $4 > $3.$i 2>&1 & done; wait
