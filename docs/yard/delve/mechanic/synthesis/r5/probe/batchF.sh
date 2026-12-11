#!/bin/sh
# Batch F (replaces E): Temper beside the course, counting a row kind laid this Work (dev 0 to 199).
#  - Chisels with a small first step (the starter's own Chisel pays a tier, as its own Cairn pays Drive Home M);
#  - Braces from the first (the starter holds none); edges beyond the second.
cd "$(dirname "$0")/.."
while pgrep -f batchD.sh > /dev/null; do sleep 10; done
FC=wall,drive,chisel,sledge,mattock,pick,brace
R() { python3 probe/rule.py out/H.json "$1"; }
CB='temperCounts="chisels" temperBeside=true'
BR='temperCounts="chisels" temperKind="brace" temperBeside=true'
ED='temperCounts="chisels" temperKind="edge" temperBeside=true temperSteps=[0,0,0,3,9,18,30,45]'
python3 probe/arm.py F-chis-sq "$(R "$CB temperSteps=[0,1,4,9,16,25,36]")" --runs 200 --start temper@1,chisel@1 --take "chisel:5,brace:2,swing:2" --forge $FC
python3 probe/arm.py F-chis-615 "$(R "$CB temperSteps=[0,1,6,15,28,45,66]")" --runs 200 --start temper@1,chisel@1 --take "chisel:5,brace:2,swing:2" --forge $FC
python3 probe/arm.py E-brace "$(R "$BR")" --runs 200 --start temper@1,brace@1 --take "brace:4,swing:2,sledge:1,chisel:2" --forge wall,drive,mattock,sledge,pick,chisel,brace
sh probe/routes1.sh chis615 "$(R "$CB temperSteps=[0,1,6,15,28,45,66]")" 1
sh probe/routes1.sh brace "$(R "$BR")" 1
python3 probe/arm.py E-edge2 "$(R "$ED")" --runs 200 --start temper@1,chisel@1 --take "chisel:3,pick:4,swing:2,brace:2" --forge $FC
