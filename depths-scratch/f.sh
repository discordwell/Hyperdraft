#!/bin/bash
# f.sh OUT args...  a fast run from a frozen copy, in the background
o=$1; shift; n=$(date +%s%N); /tmp/depths-scratch/snap.sh /tmp/depths-scratch/snaps/$n
SEA=/tmp/depths-scratch/snaps/$n setsid nohup nice -n 15 /tmp/depths-scratch/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 /tmp/depths-scratch/fast.py "$@" > /tmp/depths-scratch/$o.txt 2>&1 &
