#!/bin/bash
# gen.sh COPY NAME [-w n] SECS MIND SEED   positions from matches of MIND, on a rented machine; into ~/lab/ygo/data/NAME
R=$LEAD/reports/yugioh-balance; c=$1; n=$2; shift 2; w=3; [ "$1" = -w ] && { w=$2; shift 2; }
cd ~/lab/ygo/$c && $LEAD/bin/far -w $w -s $R -b ~/lab/ygo/$c/out-$n python $R/learn.py gen ~/lab/ygo/$c/out-$n --secs $1 --procs 4 --mind $2 --seed $3 > $R/gen-$n.txt 2>&1 && mv out-$n ~/lab/ygo/data/$n && wc -l ~/lab/ygo/data/$n >> $R/gen-$n.txt &
