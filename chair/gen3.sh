#!/bin/bash
# gen3.sh <script> <prefix> <secs>: three PyPy generators at once
export PYTHONPATH=~/tools/pypy/site; P=~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3
for i in 1 2 3; do $P $1 $2.$i.jsonl $((i*1000000)) $3 & done; wait
