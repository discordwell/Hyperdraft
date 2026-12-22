#!/bin/bash
# run.sh TREE OUT from to [level] [pairs]
TREE=$1; OUT=$2; A=$3; B=$4; mkdir -p "$OUT"; n=$(( (B-A+2)/3 ))
for i in 0 1 2; do lo=$((A+i*n)); hi=$((lo+n)); [ $hi -gt $B ] && hi=$B
 (ulimit -v 3000000; TREE=$TREE nice python /tmp/ap2/count.py $OUT/$i.jsonl $lo-$hi ${5:-hard} $6 > $OUT/$i.log 2>&1) & done; wait; cat $OUT/*.jsonl | wc -l
