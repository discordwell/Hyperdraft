#!/bin/bash
# ring.sh SEED   every deck against every other once from each side of the table's pairings (20 matches), seats in turn, two at a time
seed=$1; i=0; D=(burn dragon goat monarch warrior)
for k in 1 2 3 4; do for a in 0 1 2 3 4; do b=$(( (a+k)%5 )); jobs[i]="$((seed + 2*i + k%2)) ${D[a]}:${D[b]}"; i=$((i+1)); done; done
printf '%s\n' "${jobs[@]}" | N=1 xargs -P 2 -L 1 $HOME/lab/strong-yugioh/play.sh
