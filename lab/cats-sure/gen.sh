#!/bin/bash
# gen.sh SECONDS NAME : three parts on PyPy

for p in 0 1 2; do python ~/lab/cats-sure/gen.py $p $1 /tmp/$2-$p.jsonl ${3:-0} & done; wait
cat /tmp/$2-*.jsonl > ~/lab/cats-sure/$2.jsonl; wc -l ~/lab/cats-sure/$2.jsonl
