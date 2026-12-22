#!/bin/bash
cd ~/wt/frame
run() { WHY=1 timeout 420 $LEAD/bin/far bash -c "WHY=1 node ~/tools/play.mjs $1 $2 8101 ${3:-26}" > /tmp/frame/m-$1-$2.out 2>&1; echo "$1 $2 done $(date -u +%T)" >> /tmp/frame/all.log; }
export -f run; : > /tmp/frame/all.log
(timeout 500 $LEAD/bin/far node /tmp/frame/presses.mjs 8101 desk scp yugioh; timeout 500 $LEAD/bin/far node /tmp/frame/presses.mjs 8101 phone scp yugioh) > /tmp/frame/presses.out 2>&1 &
printf '%s\n' "clankers desk" "depths phone" "draft desk" "finance phone" "kindling desk" "minecraft phone" "mtg desk" "pokemon phone" "scp desk" "yugioh phone" "cats phone" "hearthstone desk" "kindling phone" "scp phone" "finance desk" | xargs -P 2 -I{} bash -c 'run {}'
wait
echo ALL >> /tmp/frame/all.log
