#!/bin/bash
# do.sh <http port> <file.js>: posts a script to live.mjs on the far machine; shots come back
cd ~/wt/scp || exit 1
F=$WORKERS
H=worker2
ssh -F $F $H "curl -s -m 280 --data-binary @- http://127.0.0.1:$1" < "$2"
echo
rsync -a -e "ssh -F $F" $H:~/wt/scp/shots/ ~/wt/scp/shots/
