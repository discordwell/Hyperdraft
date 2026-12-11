#!/bin/sh
# Diagnostics, dev seeds 0 to 99: does a further Cairn stand, and does the pilot or the first hand hold it back?
cd "$(dirname "$0")/.."
X=$(cat out/X.json)
FD=drive,wall,chisel,mattock,pick,sledge,brace
A() { python3 probe/arm.py "$@" --runs 100 --seeds dev > /dev/null; }
A d-c2 "$X" --start cairn@1 --forge $FD
A d-c3 "$X" --start cairn@1,cairn@1 --forge $FD
A d-c4 "$X" --start cairn@1,cairn@1,cairn@1 --forge $FD
A d-c3-plan "$(python3 probe/rule.py out/X.json 'routeTerm=1')" --start cairn@1,cairn@1 --forge $FD --env T3R6_DRIVETERM=1
A d-c3-fh4 "$X" --start cairn@1,cairn@1 --forge $FD --set tuning.mech.course.firstHand=4
A d-c4-fh4 "$X" --start cairn@1,cairn@1,cairn@1 --forge $FD --set tuning.mech.course.firstHand=4
A d-c2-fh4 "$X" --start cairn@1 --forge $FD --set tuning.mech.course.firstHand=4
echo done
