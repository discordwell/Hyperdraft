#!/bin/bash
# td.sh TREE SECONDS PROCS SEED [more]   the harness alone against Hard, same deck both sides, on worker 1, from ~/lab/strong-mtg/trees/TREE
T=$HOME/lab/strong-mtg/trees/$1; S="ssh -F $HOME/.ssh/$WORKERS worker1"; secs=$2; procs=$3; seed=$4; shift 4
$S "mkdir -p $T"; rsync -a --exclude __pycache__ -e "ssh -F $HOME/.ssh/$WORKERS" $T/ worker1:$T/
$S ". ~/venv/bin/activate; cd $T; timeout $((secs+420)) python scripts/table/think_duel.py mtg --time 4 --seconds $secs --procs $procs --seed $seed --same $*"
