#!/bin/bash
# pairs.sh COPY NAME [-w n] SECS MIND SEED   lab.py pairs with every match kept in ~/lab/ygo/data/NAME
R=$LEAD/reports/yugioh-balance; d=~/lab/ygo/$1; n=$2; shift 2; w=2; [ "$1" = -w ] && { w=$2; shift 2; }
cd $d && $LEAD/bin/far -w $w -s $R -b $d/out-$n python $R/lab.py pairs $2 --secs $1 --procs 5 --seed $3 --cards --out $d/out-$n > $R/pairs-$n.txt 2>&1 && mv out-$n ~/lab/ygo/data/$n &
