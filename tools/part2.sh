#!/bin/bash
# part2.sh DIST NAME SEED CAP PORT [SAVE]: part of a mouse run on ~/DIST, in the background; results in ~/results/NAME.
export YARD_BROWSER_SLOTS=3; mkdir -p ~/results/$2; cd $YARD
setsid nohup node ~/moth-tools/mouse-run.ts --seed $3 --hard --cap $4 --port $5 --dist ~/$1/ --out ~/results/$2 ${6:+--save $6} > ~/results/$2.txt 2>&1 &
