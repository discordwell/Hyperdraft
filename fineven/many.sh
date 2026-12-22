#!/bin/bash
# many.sh SEED N PAIRS NAME... : each patch p/NAME.py on the pairs, one after another
cd /tmp/fineven; s=$1; n=$2; pairs=$3; shift 3
for v in "$@"; do W=1 PATCH=/tmp/fineven/p/$v.py ./go.sh run hard:tries=60 /tmp/fineven/out/$v-$s.jsonl $s 500 4 $n $pairs > out/$v-$s.txt 2>&1; echo "== $v"; cat out/$v-$s.txt; done
