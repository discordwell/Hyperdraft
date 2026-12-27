#!/bin/bash
# comp.sh <tree> <test...> : the draft's core compiled, laid over a copy of the tree, and the tests run on it
T=$1; shift; L=~/lab/dr15/comp; mkdir -p $L; rsync -a --delete --exclude __pycache__ --exclude '*.so' $T/src $T/tests $T/data $T/scripts $T/docs $T/pytest.ini $T/Dockerfile $L/
cd $L; rm -rf out; mkdir out; . ~/venv/bin/activate; PATH=/tmp/mypyc-venv/bin:$PATH nice python3 scripts/compile_cores.py out draft > comp.log 2>&1; tail -2 comp.log; find out -name '*.so' | wc -l; cp -r out/. .
nice python -m pytest -q "$@" 2>&1 | tail -${TAIL:-40}
