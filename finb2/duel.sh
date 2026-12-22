#!/bin/bash
# duel.sh SNAP args : lab on machine W, printed
s=$1; shift; cd ~/wt/finance-balance; $LEAD/bin/far -w ${W:-4} -s /tmp/finb2lab.py -s /tmp/finb2/snap/$s -s /tmp/finb2/j env SNAP=$s python /tmp/finb2lab.py "$@" 2>&1 | cut -c1-1500
