#!/bin/bash
# fit.sh NAME ARGS OF fit2.py...   on worker 3 in the compiled copy NAME, output here
n=$1; shift; H=worker3; L=$HOME/lab/strong-hearthstone; S="ssh -F $HOME/.ssh/$WORKERS"
rsync -a --exclude cc --exclude out --exclude __pycache__ -e "$S" $L/ $H:$L/
$S $H "cd $L/cc/$n; OMP_NUM_THREADS=3 OPENBLAS_NUM_THREADS=3 nice -n 5 /tmp/strong-hs-venv/bin/python $L/fit2.py $*"
rsync -a -e "$S" --include '*.json' --exclude '*' $H:$L/ $L/ 
