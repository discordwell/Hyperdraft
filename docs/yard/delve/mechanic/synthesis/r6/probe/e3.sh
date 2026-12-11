#!/bin/sh
# e3.sh RULE TAG: the smith by worked edges (a cap at the forge), dev seeds 0 to 99, under out/RULE.json.
cd "$(dirname "$0")/.."
R=$(cat out/$1.json); T=$2
FS=wall,chisel,mattock,pick,sledge,drive,brace
A() { python3 probe/arm.py "$@" --runs 100 --seeds dev > /dev/null; }
A $T-s0 "$R" --start temper@1 --forge $FS --worked 0
A $T-s1 "$R" --start temper@1,chisel@2 --forge $FS --worked 1
A $T-s2 "$R" --start temper@1,chisel@2 --forge $FS --worked 2
A $T-s3 "$R" --start temper@1,chisel@2 --forge $FS --worked 3
A $T-s9 "$R" --start temper@1,chisel@2 --forge $FS
echo done
