#!/bin/sh
# Batch H: Temper beside the course counting the forged edges laid this Work (an edge above stone), dev 0 to 199:
# the rise at two and at three tiers a step, a control deck with no Temper, and the place's own metal as the bar.
cd "$(dirname "$0")/.."
while pgrep -f batchG.sh > /dev/null; do sleep 10; done
FS=wall,chisel,mattock,pick,sledge,drive,brace
R() { python3 probe/rule.py out/H.json "$1"; }
FG='temperCounts="chisels" temperKind="forged" temperBeside=true foldFresh="full"'
PL='temperCounts="chisels" temperKind="placed" temperBeside=true foldFresh="full"'
T="chisel:3,mattock:2,pick:3,swing:2,brace:2"
python3 probe/arm.py H-forged-2 "$(R "$FG temperSteps=[0,2,6,12,20,30,42]")" --runs 200 --start temper@1,chisel@2 --take "$T" --forge $FS
python3 probe/arm.py H-forged-none "$(R "$FG")" --runs 200 --start chisel@2 --take "$T" --forge $FS
python3 probe/arm.py H-forged-3 "$(R "$FG temperSteps=[0,3,9,18,30,45,63]")" --runs 200 --start temper@1,chisel@2 --take "$T" --forge $FS
python3 probe/arm.py H-placed-3 "$(R "$PL temperSteps=[0,3,9,18,30,45,63]")" --runs 200 --start temper@1,chisel@2 --take "$T" --forge $FS
python3 probe/arm.py H-forged-bare "$(R "$FG temperSteps=[0,3,9,18,30,45,63]")" --runs 200 --start temper@1,chisel@2 --forge $FS
