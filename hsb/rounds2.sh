#!/bin/bash
# rounds2.sh: two more rounds of the whole table (lab b4, served Hard), then Hard against Regular on the same decks
L=$LEAD/reports/hearthstone-balance
/tmp/hsb/rounds.sh 5 6
cd ~/lab/hs-b4 || exit 1
for w in 1 4; do timeout 420 $LEAD/bin/far -w $w -s $L nice -n 15 python $L/lab3.py vs hard regular 400 5 off=$((70000 + w * 1000)) max=330 2>&1 | grep -v ^Loaded > /tmp/hsb/HR-w$w.txt & done; wait
echo done > /tmp/hsb/HR.res
