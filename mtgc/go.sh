#!/bin/bash
# go.sh snap out each seed0 pairs [procs] : queued on machine 1. BOTS, FLIP, LOG (a name under /tmp/mtgc/log), P0 (order, 5 by itself) go along
S="ssh -F $HOME/.ssh/$WORKERS"; rsync -a -O -R -e "$S" /tmp/mtgc/lab.py /tmp/mtgc/pk /tmp/mtgc/runner.sh worker2:/
n=${P0:-5}-$(date +%H%M%S)-$2.job; printf '%s\n' "TREE=/tmp/mtgc-snap/$1 BOTS='$BOTS' FLIP=$FLIP LOG=${LOG:+/tmp/mtgc/log/$LOG} FACTORS='$FACTORS' nice -n 10 timeout ${MAX:-3000} python /tmp/mtgc/${LAB:-lab.py} /tmp/mtgc/f/$2.jsonl $3 $4 $5 ${6:-4} > /tmp/mtgc/f/$2.log 2>&1" > /tmp/mtgc/$n
rsync -a -e "$S" /tmp/mtgc/$n worker2:/tmp/mtgc/queue/; rm /tmp/mtgc/$n
$S worker2 'pgrep -f "^/bin/bash /tmp/mtgc/runner.sh" > /dev/null || (setsid nohup /tmp/mtgc/runner.sh > /tmp/mtgc/runner.log 2>&1 < /dev/null &)' 
