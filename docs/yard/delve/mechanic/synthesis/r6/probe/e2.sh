#!/bin/sh
# e2.sh RULE TAG: the cairn road by Cairns, dev seeds 0 to 99, under out/RULE.json.
cd "$(dirname "$0")/.."
R=$(cat out/$1.json); T=$2
FD=wall,drive,chisel,mattock,pick,sledge,brace
A() { python3 probe/arm.py "$@" --runs 100 --seeds dev > /dev/null; }
A $T-c1 "$R" --forge $FD
A $T-c2 "$R" --start cairn@1 --forge $FD
A $T-c2g1 "$R" --start cairn@1 --forge $FD --grant cairn@1:6
A $T-c2g2 "$R" --start cairn@1 --forge $FD --grant cairn@1:6,cairn@1:12
echo done
