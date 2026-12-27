#!/bin/bash
P=$(ls -d ~/tools/pypy/pypy3*/bin/pypy3 | head -1); export PYTHONPATH=~/tools/pypy/site; cd ~/wt/cats
for i in 100 101 102; do timeout 590 nice -n 12 $P ~/lab/cats15/twin.py 400000 $i $((i+1)) > ~/lab/cats15/long.$i 2>&1 & done; wait
