#!/bin/bash
# probe.sh OUT WHAT FIRST COUNT GAME...   full.py for some games, one after another (WORSE=1: the positions laid out on purpose)
D=$(dirname "$(realpath "$0")"); cd ${TREE:-/tmp/bounds-1/tree}; out=$1; what=$2; first=$3; count=$4; shift 4
for g in "$@"; do timeout 1500 python $D/full.py $out-$g.jsonl $g $first $count $what; done
python $D/read.py $out-*.jsonl
