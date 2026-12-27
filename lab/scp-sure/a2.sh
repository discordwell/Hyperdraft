#!/bin/bash
cd $HOME/lab/scp-sure; ./build.sh t2 | tail -1; export FASTER=2.5
(TREE=/tmp/scp-sure/t2 python again.py qset.pkl a2.0.pkl 0 1 > a2.0.log 2>&1; TREE=/tmp/scp-sure/t2 python again.py qheld.pkl h2.0.pkl 0 1 > h2.0.log 2>&1) &
TREE=/tmp/scp-sure/t0 python again.py qheld.pkl h0.0.pkl 0 2 > h0.0.log 2>&1 &
TREE=/tmp/scp-sure/t0 python again.py qheld.pkl h0.1.pkl 1 2 > h0.1.log 2>&1 &
wait
