#!/bin/sh
# e1.sh RULE TAG: the mason by walls, dev seeds 0 to 99, under out/RULE.json.
cd "$(dirname "$0")/.."
R=$(cat out/$1.json); T=$2
FF=fold,wall,drive,mattock,chisel,pick,sledge,brace
A() { python3 probe/arm.py "$@" --runs 100 --seeds dev > /dev/null; }
A $T-m1 "$R" --start fold@1 --forge $FF
A $T-m2 "$R" --start fold@1,wall@1 --forge $FF
A $T-m2g1 "$R" --start fold@1,wall@1 --forge $FF --grant wall@1:6
A $T-m2g2 "$R" --start fold@1,wall@1 --forge $FF --grant wall@1:6,wall@1:12
A $T-m2g3 "$R" --start fold@1,wall@1 --forge $FF --grant wall@1:3,wall@1:6,wall@1:12
echo done
