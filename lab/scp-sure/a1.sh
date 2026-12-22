#!/bin/bash
cd $HOME/lab/scp-sure; export FASTER=2.5
TREE=/tmp/scp-sure/t0 timeout 1450 python again.py qset.pkl a0.0.pkl 0 2 > a0.0.log 2>&1 &
TREE=/tmp/scp-sure/t0 timeout 1450 python again.py qset.pkl a0.1.pkl 1 2 > a0.1.log 2>&1 &
TREE=/tmp/scp-sure/t1 timeout 1450 python again.py qset.pkl a1.0.pkl 0 1 > a1.0.log 2>&1 &
wait
