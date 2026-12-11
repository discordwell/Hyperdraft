#!/bin/sh
# k.sh TAG RULE PLACE BONUS ROADS [RUNS] [SEEDS] [FROM]: each road from its scaler alone and with one, two and three more of its kind.
cd "$(dirname "$0")/.."
T=$1; R=$(cat out/$2.json); P=$3; E="T3R6_WAVETERM=1 T3R6_ROADBONUS=$4"; ROADS=$5; N=${6:-60}; SD=${7:-dev}; FR=${8:-0}
[ "$4" = "std" ] && E=""
FF=fold,wall,drive,mattock,chisel,pick,sledge,brace
FD=wall,drive,chisel,mattock,pick,sledge,brace
FS=wall,chisel,mattock,pick,sledge,drive,brace
A() { python3 probe/arm.py "$@" --runs $N --seeds $SD --from $FR --env "$E" --place "$P" > /dev/null; }
case "$ROADS" in *c*)
A $T-c0 "$R" --start drive@1 --forge $FD
A $T-c1 "$R" --start drive@1 --forge $FD --grant cairn@1:3
A $T-c2 "$R" --start drive@1 --forge $FD --grant cairn@1:3,cairn@1:6
A $T-c3 "$R" --start drive@1 --forge $FD --grant cairn@1:3,cairn@1:6,cairn@1:12
;; esac
case "$ROADS" in *m*)
A $T-m0 "$R" --start fold@1 --forge $FF
A $T-m1 "$R" --start fold@1 --forge $FF --grant wall@1:3
A $T-m2 "$R" --start fold@1 --forge $FF --grant wall@1:3,wall@1:6
A $T-m3 "$R" --start fold@1 --forge $FF --grant wall@1:3,wall@1:6,wall@1:12
;; esac
case "$ROADS" in *s*)
A $T-s0 "$R" --start temper@1 --forge $FS --worked 0
A $T-s1 "$R" --start temper@1 --forge $FS --worked 1
A $T-s2 "$R" --start temper@1 --forge $FS --worked 2
A $T-s3 "$R" --start temper@1 --forge $FS --worked 3
A $T-s9 "$R" --start temper@1 --forge $FS
;; esac
case "$ROADS" in *b*)
A $T-b "$R" --forge $FD
;; esac
echo done
