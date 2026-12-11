#!/bin/sh
# Diagnostics, dev seeds 0 to 99: the mason's walls, and the smith's worked edges by a cap at the forge.
cd "$(dirname "$0")/.."
X=$(cat out/X.json)
FF=fold,wall,drive,mattock,chisel,pick,sledge,brace
FS=wall,chisel,mattock,pick,sledge,drive,brace
A() { python3 probe/arm.py "$@" --runs 100 --seeds dev > /dev/null; }
A d-m2 "$X" --start fold@1,wall@1 --forge $FF
A d-m1 "$X" --start fold@1 --forge $FF
A d-m3 "$X" --start fold@1,wall@1,wall@1 --forge $FF
A d-m4 "$X" --start fold@1,wall@1,wall@1,wall@1 --forge $FF
A d-m3-fh4 "$X" --start fold@1,wall@1,wall@1 --forge $FF --set tuning.mech.course.firstHand=4
A d-s0 "$X" --start temper@1 --forge $FS --worked 0
A d-s1 "$X" --start temper@1 --forge $FS --worked 1
A d-s2 "$X" --start temper@1 --forge $FS --worked 2
A d-s3 "$X" --start temper@1 --forge $FS --worked 3
A d-s9 "$X" --start temper@1 --forge $FS
echo done
