#!/bin/bash
# run_again.sh TREE NAME [SPEC] [SET] [TRIES] [FASTER]
cd $HOME/lab/scp-sure; export TREE=$1 FASTER=${6:-2.5}
for i in 0 1 2; do python again.py ${4:-qset}.pkl $2.$i.pkl $i 3 ${3:-hard} ${5:-1} > $2.$i.log 2>&1 & done; wait
