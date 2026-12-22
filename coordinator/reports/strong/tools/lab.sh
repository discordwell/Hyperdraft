#!/bin/bash
# lab.sh LOG args   run the lab in the background on worker 2
L=$LEAD/reports/strong; log=$1; shift
(/tmp/strong/f.sh -s $L python $L/lab.py "$@" > /tmp/strong/$log 2>&1 &)
