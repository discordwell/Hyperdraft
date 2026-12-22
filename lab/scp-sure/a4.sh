#!/bin/bash
cd $HOME/lab/scp-sure; O=$HOME/lab/scp-sure-out; mkdir -p $O; export FASTER=2.5
TREE=/tmp/scp-sure/t4 python again.py qset.pkl $O/a4.pkl 0 1 > $O/a4.log 2>&1
TREE=/tmp/scp-sure/t4 python again.py qheld.pkl $O/h4.pkl 0 1 > $O/h4.log 2>&1
