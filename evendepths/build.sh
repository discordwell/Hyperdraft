#!/bin/bash
# build.sh TREE   (through far, in the worktree) the worktree's src with the compiled Depths laid beside it, under /tmp/evendepths/TREE
set -e
T=/tmp/evendepths/$1; mkdir -p "$T"
PATH=/tmp/mypyc-venv/bin:$PATH ~/venv/bin/python scripts/compile_cores.py "$T" depths > "$T/build.log" 2>&1 || { tail -20 "$T/build.log"; exit 1; }
rsync -a --exclude __pycache__ --exclude '*.so' src "$T/"
find "$T" -name '*.so' | wc -l
