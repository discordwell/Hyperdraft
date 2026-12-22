#!/bin/bash
# lanes.sh OUT n limit script args... : n processes "script i n args", each to OUT/i
o=$1 n=$2 lim=$3 s=$4; shift 4; mkdir -p $o
for i in $(seq 0 $((n-1))); do timeout $lim python ~/lab/sure-mtg/$s $i $n "$@" > $o/$i 2> $o/$i.err & done; wait
