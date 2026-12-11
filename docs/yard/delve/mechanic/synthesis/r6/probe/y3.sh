#!/bin/sh
# y3.sh: the decided rule with a road's kind taken from rewards as the pack offers it (no grant); confirm seeds 0 to 199.
cd "$(dirname "$0")/.."
R=$(cat out/Y.json); E="T3R6_WAVETERM=1 T3R6_ROADBONUS=15"
FF=fold,wall,drive,mattock,chisel,pick,sledge,brace
FD=wall,drive,chisel,mattock,pick,sledge,brace
A() { python3 probe/arm.py "$@" --runs 200 --seeds confirm --env "$E" > /dev/null; }
A yp-ct "$R" --start drive@1 --forge $FD --take "cairn:4"
A yp-mt "$R" --start fold@1 --forge $FF --take "wall:4"
A yp-ctb "$R" --start drive@1 --forge $FD --take "cairn:4,brace:2,swing:2"
echo done
