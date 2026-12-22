#!/bin/bash
# d.sh <log> <args of duel.py...>
cd ~/wt/yugioh; . ~/venv/bin/activate; l=$1; shift
PYTHONPATH=. timeout 900 $LEAD/bin/far -s /tmp/y3.py -s /tmp/ygo/duel.py env PYTHONPATH=. python /tmp/ygo/duel.py "$@" > /tmp/ygo/far_$l.log 2>&1
