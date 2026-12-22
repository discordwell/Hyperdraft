#!/bin/bash
# dq.sh LOG LINE...   (here) duels one after another on machine $W; each LINE a set of duel.py arguments; results in /tmp/depthsbal-logs/LOG
log=/tmp/depthsbal-logs/$1; shift; cd ~/wt/depths-balance; f=$(mktemp /tmp/depthsbal/jobs-XXXX); printf '%s\n' "$@" > $f
nohup $LEAD/bin/far -w $W -s /tmp/depthsbal -b /tmp/depthsbal-out/duels bash -c "while read -r l; do ~/venv/bin/python /tmp/depthsbal/duel.py \$l < /dev/null; done < $f" > $log 2>&1 &
