#!/bin/bash
# learn.sh COPY LOG [-w n] SECS   the quick player relearns its habits in COPY on a rented machine; then its pairing table
R=$LEAD/reports/yugioh-balance; d=~/lab/ygo/$1; log=$R/$2.txt; shift 2; w=2; [ "$1" = -w ] && { w=$2; shift 2; }
cd $d && { echo "# $(date +%H:%M) $d w$w"; $LEAD/bin/far -w $w -s $R -b $d/src/ai/yugioh/habits.json bash -c "python $R/lab.py pairs quick --secs 12 --procs 4; python scripts/table/duel_learn.py habits --seconds $1 --procs 5; python $R/lab.py pairs quick --secs 20 --procs 4 --cards" 2>&1; echo "# done $(date +%H:%M)"; } > $log &
