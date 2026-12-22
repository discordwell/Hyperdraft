#!/bin/bash
# play.sh COPY NAME [-w n] SECS TRIES SEED   duel_learn.py play in COPY on a rented machine; matches into ~/lab/ygo/data/NAME
R=$LEAD/reports/yugioh-balance; d=~/lab/ygo/$1; n=$2; shift 2; w=2; [ "$1" = -w ] && { w=$2; shift 2; }
cd $d && $LEAD/bin/far -w $w -b $d/out-$n python scripts/table/duel_learn.py play $d/out-$n --seconds $1 --procs 5 --tries $2 --seed $3 > $R/play-$n.txt 2>&1 && mv out-$n ~/lab/ygo/data/$n &
