#!/bin/bash
S="ssh -F $HOME/.ssh/$WORKERS"
cd ~/wt/mtg && $LEAD/bin/far -w 4 -s /tmp/m/vite.mjs -s /tmp/m/repl.mjs -s /tmp/m/remote.sh -s /tmp/m/laid.py true
$S worker4 "bash /tmp/m/remote.sh $1"
[ -n "$(pgrep -f '8264:127.0.0.1:826[4]')" ] || $S -f -N -L 8261:127.0.0.1:8261 -L 8262:127.0.0.1:8262 -L 8264:127.0.0.1:8264 worker4
