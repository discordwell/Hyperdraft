#!/bin/bash
P=$(ls -d ~/tools/pypy/pypy3*/bin/pypy3 | head -1); export PYTHONPATH=~/tools/pypy/site; cd ~/wt/cats
timeout 300 nice -n 12 $P ~/lab/cats15/twin.py 10000 0 12 6 judge > ~/lab/cats15/judged.10k 2>&1 & timeout 590 nice -n 12 $P ~/lab/cats15/twin.py 100000 200 203 6 judge > ~/lab/cats15/judged.100k 2>&1 & wait
