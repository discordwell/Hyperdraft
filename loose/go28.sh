#!/bin/bash
T=$(cat /tmp/next28); cd ~/wt/server-look || exit 1; export PATH=$LEAD/bin:$PATH
[ "$(grep -ac 'threw:' /tmp/b28-play.txt)" = 0 ] || { echo "a page threw, not landed"; exit 1; }
[ "$(git rev-parse HEAD)" = "$T" ] || { echo "the tree has moved on"; exit 1; }
was=$(curl -sm10 https://hyperdraft.discordwell.com/ | grep -o 'assets/index-[A-Za-z0-9_-]*\.js' | head -1)
land "Build 28: Kindling, Magic and Depths looked at a second time, with live main" | tail -2
git fetch -q; git merge-base --is-ancestor $T origin/cards/main && echo on-cards-main || exit 1
git merge-tree --write-tree origin/main $T | head -2
~/venv/bin/python $LEAD/bin/live-keep.py open | tail -1
python3 /tmp/playable33.py $T "$1" "$(cat /tmp/news28.txt)"
date -u +"put up %H:%M"
bash /tmp/live28.sh "$was"
