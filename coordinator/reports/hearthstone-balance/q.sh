#!/bin/bash
# q.sh NAME [-w n] N K [judge=FILE]   quick.py in the compiled copy
d=~/lab/hs-$1; shift; w=(); [ "$1" = -w ] && { w=(-w $2); shift 2; }
cd $d && exec $LEAD/bin/far "${w[@]}" -s $LEAD/reports/hearthstone-balance -s $d python $LEAD/reports/hearthstone-balance/quick.py "$@" 2>&1 | grep -v ^Loaded
