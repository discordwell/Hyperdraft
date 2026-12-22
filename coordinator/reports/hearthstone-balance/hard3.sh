#!/bin/bash
# hard3.sh TAG LAB SECS WHAT [EXTRA...]   pairs with the served Hard (WHAT: a class list or -) on machines 1, 3 and 4 at once, pooled into /tmp/hsb/TAG-*.txt
L=$(dirname $0); t=$1; b=$2; s=$3; c=$4; shift 4; [ "$c" = - ] && c=; k=${OFF:-0}
for w in ${WS:-1 3 4}; do timeout $((s + 90)) $L/c.sh $b -w $w pairs hard 14 4 $c -cards off=$((2000 + k * 50)) max=$s "$@" > /tmp/hsb/$t-$w-$k.txt 2>&1 & k=$((k + 1)); done; wait
python3 $L/pool.py /tmp/hsb/$t-?-*.txt
