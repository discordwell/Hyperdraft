#!/bin/bash
# g.sh port < js
S="ssh -F $HOME/.ssh/$WORKERS -o ControlMaster=auto -o ControlPath=/tmp/pm1/cm -o ControlPersist=600"
$S worker1 "curl -sS --max-time 170 --data-binary @- http://127.0.0.1:$1/"
rsync -a -e "$S" worker1:$HOME/wt/play-minecraft-1/shots/ ~/wt/play-minecraft-1/shots/
