#!/bin/sh
# Batch B: the mason's forge order, and Temper's count three ways, on batch A's footing (dev 0 to 199).
cd "$(dirname "$0")/.."
while pgrep -f batchA.sh > /dev/null; do sleep 10; done
FF=fold,wall,drive,mattock,chisel,pick,sledge,brace
FC=wall,drive,chisel,sledge,mattock,pick,brace
R() { python3 probe/rule.py out/H.json "$1"; }
H=$(cat out/H.json)
python3 probe/arm.py B-mason-ff "$H" --runs 200 --start fold@1,wall@1 --take "wall:5,brace:2,topple:1" --forge $FF
python3 probe/arm.py B-mason-d1 "$H" --runs 200 --start fold@1,wall@1 --take "wall:4,brace:2" --forge fold,wall,mattock,pick
python3 probe/arm.py B-chisR "$(R 'temperCounts="chisels" temperBeside=false')" --runs 200 --start temper@1,chisel@1 --take "chisel:4,brace:2,swing:2" --forge $FC
python3 probe/arm.py B-chisB "$(R 'temperCounts="chisels" temperBeside=true')" --runs 200 --start temper@1,chisel@1 --take "chisel:4,brace:2,swing:2" --forge $FC
