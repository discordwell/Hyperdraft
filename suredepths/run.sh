#!/bin/bash
# run.sh NAME CMD...   in tree NAME on machine 3; bg: LOG=x run.sh NAME CMD leaves it running, log out/x
L=/tmp/suredepths; n=$1; shift; S="ssh -F $HOME/.ssh/$WORKERS"; H=worker3
rsync -a -e "$S" $L/*.py $L/*.sh $H:$L/
C=". ~/venv/bin/activate; cd $L/t-$n; "
if [ -n "$LOG" ]; then $S $H "$C setsid nohup nice -n 5 $(printf '%q ' "$@") > $L/out/$LOG 2>&1 < /dev/null & echo started"; else $S $H "$C $(printf '%q ' "$@")"; fi
