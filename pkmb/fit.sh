#!/bin/bash
# fit.sh OUT PASSES FILES : the policy fitted on PyPy here
cd ~/wt/pokemon-balance; out=$1; n=$2; shift 2
PYTHONPATH=~/tools/pypy/site ~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 scripts/pokemon_teach.py policy "$@" --passes $n --out $out
