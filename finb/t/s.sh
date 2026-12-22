#!/bin/bash
# s.sh start size deck foe level seed | s.sh "line" "line"... : talk to seat.mjs on w4; pictures come to /tmp/finb/shots
S="ssh -F $HOME/.ssh/$WORKERS worker4"; mkdir -p /tmp/finb/shots
if [ "$1" = start ]; then shift; ssh -F $HOME/.ssh/$WORKERS worker4 "pkill -9 -f \"[s]eat.mjs.*${CTL:-8399}\"";  CTL=${CTL:-8399}
  rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" /tmp/finb/t/ worker4:/tmp/finb/t/
  A=$(printf '%q ' "$@"); $S "mkdir -p /tmp/finb/shots; . ~/venv/bin/activate; cd /tmp/finb/t; MATCH=$MATCH VIDEO=$VIDEO setsid nohup node seat.mjs $A ${P:-8301} $CTL > /tmp/finb/seat.$CTL.log 2>&1 < /dev/null & sleep 7; cat /tmp/finb/seat.$CTL.log"; exit; fi
printf '%s\n' "$@" | $S "curl -s -m 110 --data-binary @- http://127.0.0.1:${CTL:-8399}/"
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" worker4:/tmp/finb/shots/ /tmp/finb/shots/
