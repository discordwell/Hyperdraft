#!/bin/bash
# run.sh COPY LOG command...   runs in the compiled copy cc/COPY on worker 4, in the background there; its output in ~/lab/strong-yugioh/LOG there
c=$1; l=$2; shift 2; H=worker4; S="ssh -F $HOME/.ssh/$WORKERS $H"; L=$HOME/lab/strong-yugioh
$S "mkdir -p $L/cc/$c"; rsync -a --exclude __pycache__ -e "ssh -F $HOME/.ssh/$WORKERS" $L/cc/$c/ $H:$L/cc/$c/; rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" $L/*.py $H:$L/
$S ". ~/venv/bin/activate; cd $L/cc/$c; export PYTHONPATH=$L/cc/$c; setsid nohup nice -n 5 timeout 1500 $* > $L/$l 2>&1 < /dev/null & echo started"
