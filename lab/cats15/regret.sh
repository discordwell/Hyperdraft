#!/bin/bash
P=$(ls -d ~/tools/pypy/pypy3*/bin/pypy3 | head -1); [ -x "$P" ] || P=python; export PYTHONPATH=~/tools/pypy/site; cd ~/wt/cats
for i in 0 1 2; do nice -n 12 $P ~/lab/cats15/regret.py $i/3 ${1:-540} > ~/lab/cats15/regret.$i 2>&1 & done; wait
