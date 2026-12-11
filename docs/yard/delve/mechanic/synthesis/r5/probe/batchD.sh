#!/bin/sh
# Batch D: the mason's levers together; the smith from its second Chisel at steeper tiers, and ringing (dev 0 to 199).
cd "$(dirname "$0")/.."
while pgrep -f batchC.sh > /dev/null; do sleep 10; done
FF=fold,wall,drive,mattock,chisel,pick,sledge,brace
FC=wall,drive,chisel,sledge,mattock,pick,brace
R() { python3 probe/rule.py out/H.json "$1"; }
CB='temperCounts="chisels" temperBeside=true'
python3 probe/arm.py D-fold-full "$(R 'foldFresh="full"')" --runs 200 --start fold@1,wall@1 --take "wall:5,brace:2,topple:1" --forge $FF
python3 probe/arm.py D-fold-fresh-top "$(R 'foldFresh=true toppleFold=1')" --runs 200 --start fold@1,wall@1 --take "wall:5,brace:2,topple:2" --forge $FF
python3 probe/arm.py D-fold-full-sq-top "$(R 'foldFresh="full" foldSteps=[0,1,4,9,16,25,36] toppleFold=1')" --runs 200 --start fold@1,wall@1 --take "wall:5,brace:2,topple:2" --forge $FF
python3 probe/arm.py D-chisB-2nd-412 "$(R "$CB temperSteps=[0,0,4,12,24,40]")" --runs 200 --start temper@1,chisel@1 --take "chisel:5,brace:2,swing:2" --forge $FC
python3 probe/arm.py D-chisB-2nd-618 "$(R "$CB temperSteps=[0,0,6,18,36,60]")" --runs 200 --start temper@1,chisel@1 --take "chisel:5,brace:2,swing:2" --forge $FC
python3 probe/arm.py D-chisB-2nd-412-ring "$(R "$CB temperSteps=[0,0,4,12,24,40] temperRings=true")" --runs 200 --start temper@1,chisel@1 --take "chisel:5,brace:2,swing:2" --forge $FC
