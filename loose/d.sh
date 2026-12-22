#!/bin/bash
# d.sh [session] < js ; runs and syncs shots
s=${1:-desk}
ssh -F $WORKERS worker3 "curl -s -m 170 --data-binary @- 'http://127.0.0.1:8407/?s=$s'"
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" worker3:~/wt/play-cats-1/shots/ ~/wt/play-cats-1/shots/ 2>/dev/null
