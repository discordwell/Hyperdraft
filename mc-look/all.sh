#!/bin/bash
# Shoots what is asked for, e.g. "all.sh d1 d3 p2", into /tmp/mc-look
cd "$(dirname "$0")"; ./make
for a in "$@"; do m=${a:1}; [ ${a:0:1} = p ] && s=phone n=p$m || s=desk n=m$m; timeout 100 node look.mjs "../index.html?m=$m" $n $s 2>&1 | grep -v "stall\|^$\|^loaded"; done
cd /tmp/mc-look; convert p1.png p2.png p3.png p4.png +append pall.png
