#!/bin/bash
# One place, under five minutes: two lanes side by side.
cd "$(dirname "$0")/.."; o=/tmp/stay-skate-rows; export D=$o/doors.jsonl
a() { DOORS=$D FIGHTS=a2-fees,a2-seal nice -n 12 node stay/scen.ts "$1" $2 $3 $o/rows2.jsonl >> $o/log 2>&1; }
one() { a photo,debt2,high,finders 0 2; a lunch,stamp,hat 0 2; a photo,debt2,high,finders 2 3; a lunch,stamp,hat 2 3; }
two() { nice -n 12 node stay/scen.ts ten,photo1,salad1,debt1,rite,knees 1 3 $o/rows2.jsonl >> $o/log 2>&1; a cover,home,days,whip,notched,salad,chipper 0 2; DACT=3 DOORS=$D nice -n 12 node stay/scen.ts review,debt3,hook 0 2 $o/rows2.jsonl >> $o/log 2>&1; }
one & two & wait; echo "$(date +%T) batch done" >> $o/log
