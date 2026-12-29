#!/bin/bash
# loop.sh LIST PIECES60 PIECES240: pieces of nine minutes, one after another
cd ~/wt/finance-even
for i in $(seq $2); do HEAVY_LONG=1 ~/coordinator/bin/away "PROCS=5 SECS=540 scripts/table/even/cand.sh q1h hard:tries=60 1100 5100000 $1 # $i"; done
for i in $(seq $3); do HEAVY_LONG=1 ~/coordinator/bin/away "PROCS=5 SECS=540 scripts/table/even/cand.sh q2h hard 400 5200000 $1 # $i"; done
