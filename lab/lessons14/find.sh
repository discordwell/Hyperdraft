#!/bin/bash
# find.sh <machine> <game> <n> <you> <foe>: deals in which the lesson can be followed and the match is won, on a snapshot of the worktree of its own.
w=$1; g=$2; n=$3; you=$4; foe=$5; out=~/lab/lessons14/find-$g-$foe.txt
cd ~/wt/mend2-kindling; timeout 3000 $LEAD/bin/far -w $w nice python -m tests.table.lesson_play $g $n "$you" "$foe" > "$out" 2>&1; tail -3 "$out"
