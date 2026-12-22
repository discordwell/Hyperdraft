#!/bin/bash
# v.sh OUT FILES : a value fitted here on PyPy
cd ~/wt/pokemon-balance; o=$1; shift; PYTHONPATH=~/tools/pypy/site ~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 scripts/pokemon_teach.py value "$@" --passes ${PASSES:-5} --hidden ${HIDDEN:-32} --out /tmp/pkmb/in/$o.bin 2>&1
