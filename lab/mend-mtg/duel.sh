#!/bin/bash
# duel.sh NAME seconds seed A B [machines]  from the worktree: 3 lanes on each machine named (1 2 3 4), summed here
n=$1 s=$2 seed=$3 a=$4 b=$5; shift 5; ws=(${@:-1 2 3 4}); L=$((3*${#ws[@]})); O=/tmp/mend-mtg-out/$n; mkdir -p $O; cd ~/wt/mtg
for k in "${!ws[@]}"; do $LEAD/bin/far -w ${ws[k]} -s ~/lab/mend-mtg -b $O bash ~/lab/mend-mtg/run.sh $O $s $seed $L "$((3*k))..$((3*k+2))" "$a" "$b" > $O.said$k 2>&1 & done; wait
cat $O/* | python3 ~/lab/mend-mtg/sum.py "$a" "$b"
