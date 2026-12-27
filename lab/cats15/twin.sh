#!/bin/bash
P=$(ls -d ~/tools/pypy/pypy3*/bin/pypy3 | head -1); [ -x "$P" ] || P=python
export PYTHONPATH=~/tools/pypy/site
cd ~/wt/cats
echo "== 10000 looks, 30 seeds"; $P ~/lab/cats15/twin.py 10000 0 30
echo "== 400000 looks, 5 seeds"; $P ~/lab/cats15/twin.py 400000 100 105
echo "== judge 200000 looks, 4 seeds"; $P ~/lab/cats15/twin.py 200000 200 204 6 judge
