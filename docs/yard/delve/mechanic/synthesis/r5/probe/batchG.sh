#!/bin/sh
# Batch G: Temper beside the course counting the Braces laid this Work (dev 0 to 199): steeper tiers, the ring kept, a
# control without Temper, and the routes measure.
cd "$(dirname "$0")/.."
FB=wall,drive,mattock,sledge,pick,chisel,brace
R() { python3 probe/rule.py out/H.json "$1"; }
BR='temperCounts="chisels" temperKind="brace" temperBeside=true'
T="brace:4,swing:2,sledge:1,chisel:2"
python3 probe/arm.py G-brace-412 "$(R "$BR temperSteps=[0,4,12,24,40,60]")" --runs 200 --start temper@1,brace@1 --take "$T" --forge $FB
python3 probe/arm.py G-brace-none "$(R "$BR")" --runs 200 --start brace@1 --take "$T" --forge $FB
python3 probe/arm.py G-brace-618 "$(R "$BR temperSteps=[0,6,18,36,60,90]")" --runs 200 --start temper@1,brace@1 --take "$T" --forge $FB
python3 probe/arm.py G-brace-412-ring "$(R "$BR temperSteps=[0,4,12,24,40,60] temperRings=true")" --runs 200 --start temper@1,brace@1 --take "$T" --forge $FB
sh probe/routes1.sh brace412 "$(R "$BR temperSteps=[0,4,12,24,40,60] foldFresh=\"full\"")" 1
