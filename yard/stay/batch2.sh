#!/bin/bash
# One place, under five minutes: two lanes side by side.
cd "$(dirname "$0")/.."; o=/tmp/stay-skate-rows; D=$o/doors.jsonl; R=$o/rows3.jsonl
a() { DOORS=$D DACT=$1 nice -n 12 node stay/scen.ts "$2" $3 $4 $R >> $o/log 2>&1; }
one() { a 2 road 0 2; a 3 review,debt3 0 3; a 3 hook,famous,early 0 2; }
two() { nice -n 12 node stay/scen.ts hand,bells,marble,hung,pilgrims,oldno 1 3 $R >> $o/log 2>&1; a 2 larder,bowl,gap 0 2; DOORS=$D FIGHTS=a2-fees,a2-seal nice -n 12 node stay/scen.ts chipper 0 2 $R >> $o/log 2>&1; }
one & two & wait; echo "$(date +%T) batch2 done" >> $o/log
