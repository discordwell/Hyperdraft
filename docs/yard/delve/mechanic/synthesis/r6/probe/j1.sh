#!/bin/sh
# j1.sh RULE TAG PLACE: the mason by walls from the Fold alone, the planning player, dev seeds 0 to 99, foes sized by PLACE.
cd "$(dirname "$0")/.."
R=$(cat out/$1.json); T=$2; P=$3; E="T3R6_WAVETERM=1 T3R6_ROADBONUS=15"
FF=fold,wall,drive,mattock,chisel,pick,sledge,brace
A() { python3 probe/arm.py "$@" --runs 100 --seeds dev --env "$E" --place "$P" > /dev/null; }
A $T-m1 "$R" --start fold@1 --forge $FF
A $T-m1g1 "$R" --start fold@1 --forge $FF --grant wall@1:1
A $T-m1g2 "$R" --start fold@1 --forge $FF --grant wall@1:1,wall@1:6
A $T-m1g3 "$R" --start fold@1 --forge $FF --grant wall@1:1,wall@1:6,wall@1:12
echo done
