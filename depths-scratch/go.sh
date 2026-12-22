#!/bin/bash
# go.sh dir out games module flags...   one slot, PyPy, several variants after each other
cd $1; out=$2; games=$3; mod=$4; shift 4
for f in "$@"; do timeout 900 /tmp/depths-scratch/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 sim.py "$f" $games 1 $mod cards; done > $out 2>&1
echo done >> $out
