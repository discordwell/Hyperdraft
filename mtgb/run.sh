#!/bin/bash
# run.sh name tree lanes games botA botB pairs seed0 : lanes processes side by side
name=$1 tree=$2 lanes=$3 games=$4 a=$5 b=$6 pairs=$7 s0=$8
mkdir -p /tmp/mtgb/out
for i in $(seq 1 $lanes); do LISTS=$LISTS TREE=$tree python /tmp/mtgb/arena.py $a $b $games $((s0+i*7)) $pairs > /tmp/mtgb/out/$name.$i.out 2>&1 & done; wait
