#!/bin/bash
# on3.sh NAME CMD...   runs CMD in the compiled copy cc/NAME on worker 3, and brings ~/lab/strong-hearthstone/out back
n=$1; shift; H=worker3; L=$HOME/lab/strong-hearthstone; T=$L/cc/$n
rsync -a --exclude cc --exclude __pycache__ -e "ssh -F $HOME/.ssh/$WORKERS" $L/ $H:$L/
ssh -F $HOME/.ssh/$WORKERS $H "mkdir -p $L/out; . ~/venv/bin/activate; cd $T; $(printf '%q ' "$@")"
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" $H:$L/out/ $L/out/
