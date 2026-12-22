#!/bin/bash
# build.sh TREE: the worktree's src with the compiled Depths laid beside it, under /tmp/depthslevels/TREE (a new name each time)
set -e
T=/tmp/depthslevels/$1; [ ! -e "$T" ]; mkdir -p "$T"; cd ~/wt/depths-levels
PATH=/tmp/mypyc-venv/bin:$PATH nice -n 10 ~/venv/bin/python scripts/compile_cores.py "$T" depths > "$T/build.log" 2>&1 || { tail -20 "$T/build.log"; exit 1; }
rsync -a --exclude __pycache__ --exclude '*.so' src "$T/"
find "$T" -name '*.so' | wc -l
