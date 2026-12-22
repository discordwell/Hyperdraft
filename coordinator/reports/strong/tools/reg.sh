#!/bin/bash
# reg.sh LOG ARGS...   regret.py on worker 2 in the compiled Hearthstone lab tree
log=$1; shift; cd /tmp/strong/cy && nohup $LEAD/bin/far -w 2 -s $LEAD/reports/strong/regret.py env CHECK=${CHECK:-300} python $LEAD/reports/strong/regret.py "$@" > /tmp/strong/$log 2>&1 &
