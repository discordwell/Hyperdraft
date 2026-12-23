#!/bin/bash
# o.sh desk|phone : new.mjs on machine 3, and its pictures here
cd ~/wt/mend2-draft; timeout 90 $LEAD/bin/far -w 3 -s ~/lab/draft2 env DECK=$DECK SEED=${SEED:-7} node ~/lab/draft2/new.mjs $1 2>&1 | tail -6 | cut -c1-400
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" worker3:lab/draft2/out/shots/ ~/lab/draft2/out/shots/
