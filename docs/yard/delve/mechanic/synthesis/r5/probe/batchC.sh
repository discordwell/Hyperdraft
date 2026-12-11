#!/bin/sh
# Batch C: the Chisel Temper beside the course by the routes measure; then the mason's and the smith's levers (dev 0 to 199).
cd "$(dirname "$0")/.."
FF=fold,wall,drive,mattock,chisel,pick,sledge,brace
FC=wall,drive,chisel,sledge,mattock,pick,brace
R() { python3 probe/rule.py out/H.json "$1"; }
CB='temperCounts="chisels" temperBeside=true'
sh probe/routes1.sh chisB "$(R "$CB")" 1
python3 probe/arm.py C-fold-sq "$(R 'foldSteps=[0,1,4,9,16,25,36]')" --runs 200 --start fold@1,wall@1 --take "wall:5,brace:2,topple:1" --forge $FF
python3 probe/arm.py C-fold-sq-top "$(R 'foldSteps=[0,1,4,9,16,25,36] toppleFold=1')" --runs 200 --start fold@1,wall@1 --take "wall:5,brace:2,topple:2" --forge $FF
python3 probe/arm.py C-fold-fresh "$(R 'foldFresh=true')" --runs 200 --start fold@1,wall@1 --take "wall:5,brace:2,topple:1" --forge $FF
python3 probe/arm.py C-chisB-412 "$(R "$CB temperSteps=[0,4,12,24,40]")" --runs 200 --start temper@1,chisel@1 --take "chisel:4,brace:2,swing:2" --forge $FC
python3 probe/arm.py C-chisB-cf "$(R "$CB")" --runs 200 --start temper@1,chisel@1 --take "chisel:4,brace:2,swing:2" --forge wall,chisel,mattock,sledge,pick,drive,brace
python3 probe/arm.py C-chisB-2nd "$(R "$CB temperSteps=[0,0,3,9,18,30]")" --runs 200 --start temper@1,chisel@1 --take "chisel:4,brace:2,swing:2" --forge $FC
