#!/bin/sh
# Batch X: the decided rule (out/X.json) on confirm seeds 0 to 199: each road from its seed, its control without its
# scaler, the two rival roads with Drive Home never laid, the bare starter, the as-built control, and the ring's price.
cd "$(dirname "$0")/.."
X=$(cat out/X.json)
FD=drive,wall,chisel,mattock,pick,sledge,brace
FF=fold,wall,drive,mattock,chisel,pick,sledge,brace
FS=wall,chisel,mattock,pick,sledge,drive,brace
DEAD='tuning.mech.course.dead=["delve_drive"]'
A() { python3 probe/arm.py "$@" --runs 200 --seeds confirm; }
A Xc-smith "$X" --start temper@1,chisel@2 --forge $FS
A Xc-mason "$X" --start fold@1,wall@1 --take "wall:5,brace:2,topple:1" --forge $FF
A Xc-cairn "$X" --start cairn@1 --take "cairn:4,brace:2,swing:2" --forge $FD
A Xc-bare "$X" --forge $FD
A Xc-smith-none "$X" --start chisel@2 --forge $FS
A Xc-mason-none "$X" --start wall@1 --take "wall:5,brace:2,topple:1" --forge $FF
A Xc-smith-nodrive "$X" --start temper@1,chisel@2 --forge $FS --set "$DEAD"
A Xc-mason-nodrive "$X" --start fold@1,wall@1 --take "wall:5,brace:2,topple:1" --forge $FF --set "$DEAD"
A Bc-bare '{}' --forge $FD
A Xc-smith-quiet "$(python3 probe/rule.py out/X.json 'temperRings=false')" --start temper@1,chisel@2 --forge $FS
sh probe/routes1.sh X "$X" 1
