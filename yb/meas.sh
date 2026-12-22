#!/bin/bash
# meas.sh COPY LOG MACHINE SEED: Goat Control against the other four, Hard at 60 tries, in the background
R=$LEAD/reports/yugioh-balance; cd ~/lab/ygo/$1 && { echo "# $(date +%H:%M) $1 w$3 seed $4"; $LEAD/bin/far -w $3 -s $R python $R/lab.py pairs hard:tries=60 --only warrior-goat,goat-monarch,goat-burn,goat-dragon --cards --procs 5 --secs 130 --seed $4 2>&1; } > ~/lab/ygo/scapegoat/$2.txt &
