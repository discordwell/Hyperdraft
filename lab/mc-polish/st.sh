#!/bin/bash
# st.sh <name> <size>:<seed>[:hover=hand.X] ...   the pictures come to ~/lab/mc-polish/out/st
W=${W:-1}; L=~/lab/mc-polish; S="-F $HOME/.ssh/$WORKERS"; h=worker$W; P=8971; n=$1; shift
ssh $S $h "mkdir -p $L"; scp -q $S $L/{still,steady}.mjs $h:$L/; scp -q $S ~/tools/browse.mjs $h:tools/
ssh $S $h "cd $L && rm -f shots/$n-*.png; GPU=${GPU-1} DPR=${DPR:-1} DECK='${DECK:-raider}' FOE='${FOE:-miner}' ~/bin/heavy timeout 400 node still.mjs $P $n $(printf '%q ' "$@")"
mkdir -p $L/out/st; rsync -a -e "ssh $S" --include="$n-*.png" --exclude='*' "$h:$L/shots/" "$L/out/st/"
