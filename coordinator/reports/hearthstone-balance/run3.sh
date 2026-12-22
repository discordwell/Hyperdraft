#!/bin/bash
# run3.sh TAG LAB SECS OFF WORDS...   lab3.py pairs with the served Hard on the two quiet machines (1 and 4), 5 processes each, at low priority;
# each machine has its own deals from OFF on; output /tmp/hsb/TAG-w1.txt and -w4.txt; then a table of the changes (effect.py)
L=$LEAD/reports/hearthstone-balance; t=$1; b=$2; s=$3; o=$4; shift 4; cd ~/lab/hs-$b || exit 1
for w in ${WS:-1 4}; do timeout $((s + 90)) $LEAD/bin/far -w $w -s $L nice -n 15 python $L/lab3.py pairs ${LV:-hard} ${N:-60} 5 "$@" -cards off=$((o + w * 60)) max=$s 2>&1 | grep -v ^Loaded > /tmp/hsb/$t-w$w.txt & done; wait
python3 $L/effect.py /tmp/hsb/$t-w?.txt
