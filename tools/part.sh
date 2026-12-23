#!/bin/bash
# part.sh N SEED CAP PORT [SAVE]: one part of a mouse run on ~/dist-new, in the background.
export YARD_BROWSER_SLOTS=3; mkdir -p ~/results/new$1; cd $YARD
setsid nohup node ~/moth-tools/mouse-run.ts --seed $2 --hard --cap $3 --port $4 --dist ~/dist-new/ --out ~/results/new$1 ${5:+--save $5} > ~/results/new$1.txt 2>&1 &
