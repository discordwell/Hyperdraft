#!/bin/bash
# go.sh COPY LOG [-w n] lab arguments...   the lab in ~/lab/ygo/COPY on a rented machine, in the background; output in reports/yugioh-balance/LOG.txt
R=$LEAD/reports/yugioh-balance; d=~/lab/ygo/$1; log=$R/$2.txt; shift 2; w=2; [ "$1" = -w ] && { w=$2; shift 2; }
cd $d && { echo "# $(date +%H:%M) $d w$w $*"; $LEAD/bin/far -w $w -s $R python $R/lab.py "$@" 2>&1; } > $log &
