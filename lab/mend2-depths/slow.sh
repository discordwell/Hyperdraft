#!/bin/bash
# slow.sh SIZE SCENE TAG [from] [ms] [step]   STILL=1: with reduced motion
cd ~/lab/mend2-depths; $LEAD/bin/far -w 2 env STILL=$STILL PACE=$PACE LAG=$LAG node ~/lab/mend2-depths/slow.mjs 8248 "$@"
rsync -a --delete -e "ssh -F $HOME/.ssh/$WORKERS" worker2:~/lab/mend2-depths/shots/slow-$3 ~/lab/mend2-depths/shots/
