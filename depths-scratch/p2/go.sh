#!/bin/bash
# go.sh out games module flags...   one slot, PyPy, several variants after each other
out=$1; games=$2; mod=$3; shift 3
for f in "$@"; do timeout 900 /tmp/depths-scratch/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 sim.py "$f" $games 1 $mod cards; done > $out 2>&1
