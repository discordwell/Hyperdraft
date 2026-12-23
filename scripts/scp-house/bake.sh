#!/bin/bash
# The baked light of SCP's house, from frontend/src/table/games/scp/plan.json into frontend/src/table/games/scp/light.
#   bake.sh <python with numpy and Pillow> <samples> [scene ...]     (minutes; the last bake was 48 samples)
# WORK is where the raw pictures go. With "-" for the python they are only baked, with 0 samples only put on their sheets.
set -e; cd "$(dirname "$0")"; PY=$1 N=$2; shift 2; G=../../frontend/src/table/games/scp; W=${WORK:-/tmp/scp-house}; mkdir -p $W $G/light
if [ $N != 0 ]; then gcc -O3 -march=native -ffast-math -fopenmp bake.c -lm -o $W/bake 2> $W/gcc.log; node scene.mjs $G/plan.json $W; fi
for s in ${@:-desk phone hallDesk hallPhone}; do
  k=1.25; [[ $s == *hone ]] && k=2
  [ $N = 0 ] || for v in $s $([[ $s == hall* ]] || echo $s-shut $s-open); do $W/bake $W/$v.txt $W/$v $k $N > $W/$v.json; done
  [ $PY = - ] || $PY sheet.py $W $s $G/light
done
