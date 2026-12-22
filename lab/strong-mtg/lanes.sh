#!/bin/bash
# lanes.sh TREE LANES OUT script.py args...   script.py lane lanes args... on worker 1 in LANES processes, from trees/TREE, once my other runs there have ended
N=$1; T=$HOME/lab/strong-mtg/trees/$1; L=$2; O=$HOME/lab/strong-mtg/$3; shift 3; H=worker1; S="ssh -F $HOME/.ssh/$WORKERS $H"
$S "mkdir -p $T"; rsync -a --exclude __pycache__ -e "ssh -F $HOME/.ssh/$WORKERS" $T/ $H:$T/
rsync -a --include='*.py' --include='far_lanes.sh' --include='data/***' --exclude='*' -e "ssh -F $HOME/.ssh/$WORKERS" $HOME/lab/strong-mtg/ $H:$HOME/lab/strong-mtg/
$S "~/lab/strong-mtg/far_lanes.sh $N $L $*" > $O 2> $O.err
