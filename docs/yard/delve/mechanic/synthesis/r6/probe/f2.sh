#!/bin/sh
# f2.sh RULE TAG BONUS: the cairn road by Cairns with the planning player, dev seeds 0 to 99.
cd "$(dirname "$0")/.."
R=$(cat out/$1.json); T=$2; E="T3R6_WAVETERM=1 T3R6_ROADBONUS=$3"
FD=wall,drive,chisel,mattock,pick,sledge,brace
A() { python3 probe/arm.py "$@" --runs 100 --seeds dev --env "$E" > /dev/null; }
A $T-c2 "$R" --start cairn@1 --forge $FD
A $T-c2g1 "$R" --start cairn@1 --forge $FD --grant cairn@1:6
A $T-c2g2 "$R" --start cairn@1 --forge $FD --grant cairn@1:6,cairn@1:12
A $T-c1 "$R" --forge $FD
echo done
