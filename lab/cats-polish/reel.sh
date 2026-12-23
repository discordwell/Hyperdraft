#!/bin/bash
# reel.sh "<args>" ...: several reels at once
cd ~/wt/mend2-cats; L=~/lab/cats-polish; printf '%s\n' "$@" > /tmp/cats-reels.txt
$LEAD/bin/far -w 1 -s /tmp/cats-reels.txt -s $L/reel.mjs -s $L/sheet.py bash -c "xargs -a /tmp/cats-reels.txt -d '\n' -P 3 -I{} sh -c 'timeout 200 node $L/reel.mjs {} 2>&1 | grep -v \"^\$\" | cut -c1-900'"
