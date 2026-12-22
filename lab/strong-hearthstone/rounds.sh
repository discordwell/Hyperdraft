#!/bin/bash
# rounds.sh COPY FROM-ROUND TO-ROUND RIDGE   on worker 3: rounds of judge learning in the compiled copy: jN plays, jN+1 is fitted from jN on its matches and those of the two before, and meets j0 at Regular
L=$HOME/lab/strong-hearthstone; cd $L/cc/$1; R=${4:-10}; T=${5:-a}; D=/tmp/shs-fd/$T; mkdir -p $D; . ~/venv/bin/activate
[ -f $D/j0.json ] || cp src/ai/hearthstone/judge.json $D/j0.json
for n in $(seq $2 $3); do
  python $L/gen4.py $D/r$n $n ${SECS:-120} 3 ${LV:-regular} $D/j$n.json
  sets="$D/r$n*1"; [ -d $D/r$((n-1)) ] && sets="$sets $D/r$((n-1))*0.5"; [ -d $D/r$((n-2)) ] && sets="$sets $D/r$((n-2))*0.25"
  OPENBLAS_NUM_THREADS=3 /tmp/strong-hs-venv/bin/python $L/fit3.py $D/j$n.json $D/j$((n+1)).json $R $sets
  python $L/duel4.py $D/j$((n+1)).json $D/j0.json ${DUEL:-40} 3 ${LV:-regular}
done
