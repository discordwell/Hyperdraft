#!/bin/bash
while pgrep -f "bin/far-play" >/dev/null; do sleep 2; done
grep -a "^depths" /tmp/b26-play.txt | cut -c1-300
[ "$(grep -ac 'threw:' /tmp/b26-play.txt)" = 0 ] && [ "$(grep -ac '"moves"' /tmp/b26-play.txt)" = 12 ] || { echo "matches not clean, not landed"; exit 1; }
T=$(cat /tmp/next26); cd ~/wt/server-look || exit 1
$LEAD/bin/land "Build 26: with live main" | tail -2
git fetch -q; git merge-base --is-ancestor $T origin/cards/main && echo on-cards-main || exit 1
git merge-tree --write-tree origin/main $T | head -2
~/venv/bin/python $LEAD/bin/live-keep.py open | tail -1
python3 /tmp/playable32.py $T "3120 server tests, 1 skipped; 1174 page tests, 1 skipped; 878 compiled, 9 skipped; 12 matches through the page, nothing wrong; nothing under src/server changed"
date -u +"put up %H:%M"
bash /tmp/live26.sh
