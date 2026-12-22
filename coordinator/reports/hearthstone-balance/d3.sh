#!/bin/bash
# d3.sh TAG LAB SECS OFF WORDS...   design3.py on machines 1 and 4, 5 processes each, low priority; /tmp/hsb/d3/TAG-w*.json
L=$LEAD/reports/hearthstone-balance; t=$1; b=$2; s=$3; o=$4; shift 4; cd ~/lab/hs-$b || exit 1; mkdir -p /tmp/hsb/d3
for w in 1 4; do timeout $((s + 120)) $LEAD/bin/far -w $w -s $L -b /tmp/hsb/d3/$t-w$w.json nice -n 15 bash -c "mkdir -p /tmp/hsb/d3; python $L/design3.py 5 /tmp/hsb/d3/$t-w$w.json off=$((o + w * 5000)) max=$s $*" 2>&1 | grep -v ^Loaded & done; wait
