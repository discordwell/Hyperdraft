#!/bin/sh
# i3.sh RULE TAG: the smith by worked edges from Temper alone, the planning player, dev seeds 0 to 99.
cd "$(dirname "$0")/.."
R=$(cat out/$1.json); T=$2; E="T3R6_WAVETERM=1 T3R6_ROADBONUS=15"
FS=wall,chisel,mattock,pick,sledge,drive,brace
A() { python3 probe/arm.py "$@" --runs 100 --seeds dev --env "$E" > /dev/null; }
A $T-s9 "$R" --start temper@1 --forge $FS
A $T-s1 "$R" --start temper@1 --forge $FS --worked 1
A $T-s2 "$R" --start temper@1 --forge $FS --worked 2
A $T-s3 "$R" --start temper@1 --forge $FS --worked 3
A $T-s4 "$R" --start temper@1 --forge $FS --worked 4
echo done
