#!/bin/sh
# y2.sh TAG RULE BONUS G1 G2 G3: the cairn road under out/RULE.json with Cairns joining after fights G1, G2, G3; confirm seeds 0 to 199.
cd "$(dirname "$0")/.."
T=$1; R=$(cat out/$2.json); E="T3R6_WAVETERM=1 T3R6_ROADBONUS=$3"
[ "$3" = "std" ] && E=""
FD=wall,drive,chisel,mattock,pick,sledge,brace
A() { python3 probe/arm.py "$@" --runs 200 --seeds confirm --env "$E" > /dev/null; }
A $T-b "$R" --forge $FD
A $T-c0 "$R" --start drive@1 --forge $FD
A $T-c1 "$R" --start drive@1 --forge $FD --grant cairn@1:$4
A $T-c2 "$R" --start drive@1 --forge $FD --grant cairn@1:$4,cairn@1:$5
A $T-c3 "$R" --start drive@1 --forge $FD --grant cairn@1:$4,cairn@1:$5,cairn@1:$6
echo done
