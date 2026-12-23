#!/bin/bash
# es.sh <name> <size>:<seed>:<how>…   endstill.mjs on machine 1; pictures to out/st
L=~/lab/mc-polish; S="-F $HOME/.ssh/$WORKERS"; h=worker1; n=$1; shift
scp -q $S $L/{endstill,steady}.mjs $h:$L/; scp -q $S ~/tools/browse.mjs $h:tools/
ssh $S $h "cd $L && rm -f shots/$n-*.png; GPU=$GPU DPR=${DPR:-1} BACK=$BACK CALM=$CALM DECK='${DECK:-raider}' FOE='${FOE:-miner}' ~/bin/heavy timeout 500 node endstill.mjs 8971 $n $(printf '%q ' "$@")"
mkdir -p $L/out/st; rsync -a -e "ssh $S" --include="$n-*.png" --exclude='*' "$h:$L/shots/" "$L/out/st/"; ls $L/out/st/$n-*
