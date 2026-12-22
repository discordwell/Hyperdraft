#!/bin/bash
# py.sh <lab arguments>: the lab on CPython; PYPY=1 py.sh ... on PyPy. From the worktree, through far.
L=$(dirname "$(realpath "$0")")/lab.py
if [ -n "$PYPY" ] || [ "$1" = pypy ]; then [ "$1" = pypy ] && shift; export PYTHONPATH=~/tools/pypy/site; exec ~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 "$L" "$@"; fi
exec python "$L" "$@"
