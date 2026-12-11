#!/bin/sh
# Batch A: one footing for every road. The strong player (drive.ts, beam 60, ore at 3x), Hard, dev seeds 0 to 199, the
# wall raised early at the forge (draft-4's finding), each road opened by its seed (the first morning's choice).
cd "$(dirname "$0")/.."
H=$(cat out/H.json)
FD=drive,wall,chisel,mattock,pick,sledge,brace
FM=wall,fold,drive,mattock,chisel,pick,sledge,brace
FT=wall,mattock,sledge,pick,chisel,drive,brace
python3 probe/arm.py A-B-bare '{}' --runs 200 --forge $FD
python3 probe/arm.py A-H-bare "$H" --runs 200 --forge $FD
python3 probe/arm.py A-H-cairn "$H" --runs 200 --start cairn@1 --take "cairn:4,brace:2,swing:2" --forge $FD
python3 probe/arm.py A-H-mason "$H" --runs 200 --start fold@1,wall@1 --take "wall:5,brace:2,topple:1" --forge $FM
python3 probe/arm.py A-H-smith "$H" --runs 200 --start temper@1,hone@1 --take "hone:3,swing:2,sledge:1,brace:2" --forge $FT
