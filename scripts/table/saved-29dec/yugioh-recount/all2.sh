#!/bin/bash
r=~/coordinator/scratch/yugioh-recount/run.sh
while pgrep -f "bin/far.*yugioh-even" >/dev/null; do sleep 2; done
$r regular 75 reg-new2 1103; $r regular 75 reg-old2 1104 old
$r hard 560 hard-new1 1111; $r hard 560 hard-old1 1112 old; $r hard 560 hard-new2 1113; $r hard 560 hard-old2 1114 old
