#!/bin/bash
# run2.sh TREE OUT LIMIT-seconds
mkdir -p "$2"; for i in 0 1 2; do (TREE=$1 nice timeout $3 python /tmp/ap2/count.py $2/$i.jsonl $((i*53))-$((i*53+53)) hard > $2/$i.log 2>&1) & done; wait; cat $2/*.jsonl | wc -l
