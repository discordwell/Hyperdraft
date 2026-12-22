#!/bin/bash
# lab.sh NAME ARGS...  : pokemon_lab.py on PyPy on the worker, output /tmp/pkmb/NAME.jsonl and .txt here
# LAB=worktree chooses the tree
cd ${LAB:-~/wt/pokemon-balance}; what=$1; name=$2; shift 2
$LEAD/bin/far -s /tmp/pkmb/in -b /tmp/pkmb/$name.jsonl bash -c "mkdir -p /tmp/pkmb; rm -f /tmp/pkmb/$name.jsonl; PYTHONPATH=~/tools/pypy/site ~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 scripts/pokemon_lab.py $what /tmp/pkmb/$name.jsonl $*" > /tmp/pkmb/$name.txt 2>&1
