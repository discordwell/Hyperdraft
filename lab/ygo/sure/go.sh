#!/bin/bash
# go.sh COPY LOG script arguments...   runs a script of ~/lab/ygo/sure in the copy, on machine 2; output in ~/lab/ygo/sure/LOG.txt, data/ comes back
R=~/lab/ygo/sure; d=$R/$1; log=$R/$2.txt; s=$3; shift 3; cd $d
send=(); for f in $R/*.py; do send+=(-s $f); done
{ echo "# $(date +%H:%M) $d $s $*"; $LEAD/bin/far -w 2 "${send[@]}" -b $R/data env PROCS=${PROCS:-3} YROOT=$d python $R/$s "$@" 2>&1; echo "# done $(date +%H:%M)"; } > $log
