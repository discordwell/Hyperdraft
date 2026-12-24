#!/bin/bash
# send.sh NAME COMMAND...   puts a job into q/ on machine 1, with the lists in mods/
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" ~/lab/mc-even/mods ~/lab/mc-even/lab.py ~/lab/mc-even/screen.sh ~/lab/mc-even/worker.sh worker1:lab/mc-even/
n=$1; shift; echo "$*" | timeout 30 ssh -F $WORKERS worker1 "mkdir -p ~/lab/mc-even/q; cat > ~/lab/mc-even/q/.$n; mv ~/lab/mc-even/q/.$n ~/lab/mc-even/q/$n"
