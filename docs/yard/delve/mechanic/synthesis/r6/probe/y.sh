#!/bin/sh
# y.sh TAG BONUS PART: the decided rule (out/Y.json) on confirm seeds 0 to 199, the pack's sizes. BONUS "std" is the
# balance read's strong player as round 5 ran it; a number is the planning player (the wave term and that road bonus).
cd "$(dirname "$0")/.."
T=$1; R=$(cat out/Y.json); E="T3R6_WAVETERM=1 T3R6_ROADBONUS=$2"; PART=$3
[ "$2" = "std" ] && E=""
FF=fold,wall,drive,mattock,chisel,pick,sledge,brace
FD=wall,drive,chisel,mattock,pick,sledge,brace
FS=wall,chisel,mattock,pick,sledge,drive,brace
DEAD='tuning.mech.course.dead=["delve_drive"]'
A() { python3 probe/arm.py "$@" --runs 200 --seeds confirm --env "$E" > /dev/null; }
case "$PART" in c)
A $T-b "$R" --forge $FD
A $T-c0 "$R" --start drive@1 --forge $FD
A $T-c1 "$R" --start drive@1 --forge $FD --grant cairn@1:3
A $T-c2 "$R" --start drive@1 --forge $FD --grant cairn@1:3,cairn@1:6
A $T-c3 "$R" --start drive@1 --forge $FD --grant cairn@1:3,cairn@1:6,cairn@1:12
;; m)
A $T-m0 "$R" --start fold@1 --forge $FF
A $T-m1 "$R" --start fold@1 --forge $FF --grant wall@1:3
A $T-m2 "$R" --start fold@1 --forge $FF --grant wall@1:3,wall@1:6
A $T-m3 "$R" --start fold@1 --forge $FF --grant wall@1:3,wall@1:6,wall@1:12
;; s)
A $T-s0 "$R" --start temper@1 --forge $FS --worked 0
A $T-s1 "$R" --start temper@1 --forge $FS --worked 1
A $T-s2 "$R" --start temper@1 --forge $FS --worked 2
A $T-s3 "$R" --start temper@1 --forge $FS --worked 3
A $T-s9 "$R" --start temper@1 --forge $FS
;; x)
A $T-m2-nofold "$R" --forge $FF --grant wall@1:3,wall@1:6
A $T-s9-notemper "$R" --forge $FS
A $T-m2-nodrive "$R" --start fold@1 --forge $FF --grant wall@1:3,wall@1:6 --set "$DEAD"
A $T-s9-nodrive "$R" --start temper@1 --forge $FS --set "$DEAD"
A $T-c2-nodrive "$R" --start drive@1 --forge $FD --grant cairn@1:3,cairn@1:6 --set "$DEAD"
;; esac
echo done
