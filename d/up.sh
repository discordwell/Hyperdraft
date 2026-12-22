#!/bin/bash
S="ssh -F $HOME/.ssh/$WORKERS"
cd ~/wt/draft && $LEAD/bin/far -s /tmp/d/vite.mjs -s /tmp/d/repl.mjs -s /tmp/d/remote.sh -s /tmp/d/scene_server.py -s /tmp/d/scenes.json -s /tmp/d/advice.py true
$S worker3 "bash /tmp/d/remote.sh $1"
[ -n "$(pgrep -f '8274:127.0.0.1:827[4]')" ] || $S -f -N -L 8271:127.0.0.1:8271 -L 8272:127.0.0.1:8272 -L 8274:127.0.0.1:8274 worker3
