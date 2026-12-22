#!/bin/bash
# go.sh SNAP LOG lab args...  in the background, on machine ${W:-4}; output /tmp/finb2/out/LOG.txt
mkdir -p /tmp/finb2/out; s=$1; l=/tmp/finb2/out/$2.txt; shift 2; cd ~/wt/finance-balance
{ echo "# $(date +%H:%M) $s $*"; $LEAD/bin/far -w ${W:-4} env SNAP=$s OMP_NUM_THREADS=1 python /tmp/finb2/lab.py "$@" 2>&1; } > $l
