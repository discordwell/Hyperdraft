#!/bin/sh
# g1.sh TAG PLACE-JSON: each road built, the planning player, on foes below the meadow sized by PLACE; dev seeds 0 to 59.
cd "$(dirname "$0")/.."
R=$(cat out/R3.json); T=$1; P=$2; E="T3R6_WAVETERM=1 T3R6_ROADBONUS=15"
FF=fold,wall,drive,mattock,chisel,pick,sledge,brace
FD=wall,drive,chisel,mattock,pick,sledge,brace
FS=wall,chisel,mattock,pick,sledge,drive,brace
A() { python3 probe/arm.py "$@" --runs 60 --seeds dev --env "$E" --place "$P" > /dev/null; }
A $T-m1 "$R" --start fold@1 --forge $FF
A $T-m1g2 "$R" --start fold@1 --forge $FF --grant wall@1:3,wall@1:6
A $T-c2 "$R" --start cairn@1 --forge $FD
A $T-c2g2 "$R" --start cairn@1 --forge $FD --grant cairn@1:6,cairn@1:12
A $T-s9 "$R" --start temper@1 --forge $FS
A $T-s2 "$R" --start temper@1 --forge $FS --worked 2
echo done
