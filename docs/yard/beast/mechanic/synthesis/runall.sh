#!/bin/sh
# Every reading the synthesis reports, for one pool. Usage: sh runall.sh dev 20
P=$1; N=$2; D=out-$P; mkdir -p $D
python3 -B sim.py players --pool $P --seeds $N --out $D/players.json > $D/players.txt 2>&1
python3 -B sim.py decks --pool $P --seeds $N --act 2 --size 17 --players search,everything --random-decks 30 --out $D/decks-a2-17.json > $D/decks-a2-17.txt 2>&1
python3 -B sim.py decks --pool $P --seeds $N --act 3 --size 24 --players search,everything --random-decks 30 --out $D/decks-a3-24.json > $D/decks-a3-24.txt 2>&1
python3 -B sim.py slow --pool $P --seeds $N --out $D/slow.json > $D/slow.txt 2>&1
python3 -B sim.py finds --pool $P --seeds $N --out $D/finds.json > $D/finds.txt 2>&1
python3 -B sim.py draws --pool $P --seeds $N --out $D/draws.json > $D/draws.txt 2>&1
LONG_ACT=3 REFILL=each python3 -B sim.py routes --pool $P --seeds $N --player search --out $D/routes-each.json > $D/routes-each.txt 2>&1
LONG_ACT=3 REFILL=clear python3 -B sim.py routes --pool $P --seeds $N --player search --out $D/routes-clear.json > $D/routes-clear.txt 2>&1
for arm in "BASE=1" "HOLD=0" "CORNER=bite" "HOLDX=1" "CORNER=riled" "CORNER=both" "LEFTOVER=need" "LEFTOVER=1" "PANIC=0" "HYPE_RULE=aimed" "WMUL=1" "HAND=half"; do
  env $arm python3 -B sim.py variants --pool $P --seeds $N --acts 1 --out "$D/arm-$arm.json" > "$D/arm-$arm.txt" 2>&1
done
echo done > $D/DONE
