#!/bin/bash
# gen.sh SECONDS NAME : three parts on PyPy
export PYTHONPATH=~/tools/pypy/site
for p in 0 1 2; do ~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 ~/lab/cats-sure/gen.py $p $1 /tmp/$2-$p.jsonl & done; wait
cat /tmp/$2-*.jsonl > ~/lab/cats-sure/$2.jsonl; wc -l ~/lab/cats-sure/$2.jsonl
