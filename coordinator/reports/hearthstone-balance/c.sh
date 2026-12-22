#!/bin/bash
# c.sh NAME [-w n] args...   lab2.py in the compiled copy ~/lab/hs-NAME, on a rented machine
d=~/lab/hs-$1; shift; w=(); [ "$1" = -w ] && { w=(-w $2); shift 2; }
cd $d && exec $LEAD/bin/far "${w[@]}" -s $LEAD/reports/hearthstone-balance python $LEAD/reports/hearthstone-balance/lab2.py "$@" 2>&1 | grep -v ^Loaded
