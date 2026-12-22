#!/bin/bash
# many.sh COPY LOG [-w n] SECS "duel A B ..." "duel C D ..."   several lab runs one after the other on one machine, four processes
R=$LEAD/reports/yugioh-balance; d=~/lab/ygo/$1; log=$R/$2.txt; shift 2; w=2; [ "$1" = -w ] && { w=$2; shift 2; }; secs=$1; shift
cmd=""; for a in "$@"; do cmd+="python $R/lab.py $a --procs 4 --secs $secs; "; done
cd $d && { echo "# $(date +%H:%M) $d w$w"; $LEAD/bin/far -w $w -s $R bash -c "$cmd" 2>&1; echo "# done $(date +%H:%M)"; } > $log &
