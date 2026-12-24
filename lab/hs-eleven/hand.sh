#!/bin/bash
# hand.sh on|off: the open browser on machine 1. It keeps one of the three places of `heavy`, so it goes when nobody looks.
S="-F $HOME/.ssh/$WORKERS"; h=worker1
[ "$1" = off ] && { ssh $S $h 'pkill -KILL -f "[h]and.mjs 8379"; true'; exit; }
ssh $S $h 'pgrep -f "^[n]ode hand.mjs 8379" > /dev/null || { cd ~/lab/hs-eleven; . ~/venv/bin/activate; BASE=http://127.0.0.1:8378 setsid nohup timeout 3h ~/bin/heavy node hand.mjs 8379 > /tmp/hs11-hand.log 2>&1 < /dev/null & }; for i in $(seq 1 90); do curl -sm2 -o /dev/null http://127.0.0.1:8379/ && { echo up; exit; }; sleep 1; done; echo waits for a place'
