#!/bin/bash
# run2.sh TAG LAB SECS OFF [CLASSES] [EXTRA...]   pairs with the served Hard on the two quiet machines (1 and 4), 5 processes each, at low priority;
# deals start at OFF (each machine its own), output /tmp/hsb/TAG-w1.txt and -w4.txt, pooled at the end
L=$LEAD/reports/hearthstone-balance; t=$1; b=$2; s=$3; o=$4; shift 4; cd ~/lab/hs-$b || exit 1
for w in ${WS:-1 4}; do timeout $((s + 90)) $LEAD/bin/far -w $w -s $L nice -n 15 python $L/lab2.py pairs hard 40 5 "$@" -cards off=$((o + w * 40)) max=$s 2>&1 | grep -v ^Loaded > /tmp/hsb/$t-w$w.txt & done; wait
python3 $L/pool.py /tmp/hsb/$t-w?.txt
