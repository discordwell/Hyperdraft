#!/bin/bash
# on the worker: far_lanes.sh TREE LANES script.py args...
. ~/venv/bin/activate; cd ~/lab/strong-mtg
while pgrep -f '[t]hink_duel.py mtg|[s]trong-mtg/lanes' > /dev/null; do sleep 5; done
export TREE=$HOME/lab/strong-mtg/trees/$1; L=$2; s=$3; shift 3
mkdir -p lanes; for i in $(seq 0 $((L-1))); do python $HOME/lab/strong-mtg/lanes/../$s $i $L "$@" & done; wait
