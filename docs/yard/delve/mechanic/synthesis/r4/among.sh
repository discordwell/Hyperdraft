#!/bin/sh
# among.sh NAME 'JSON of course keys' FELL-JSON TAG card,card: Drive Home's partners searched among the named cards
# only (probe/routes-among.ts, the tool with one flag more), reading NAME's cache for every other arm.
S=${T3R4:?set T3R4 to the scratch folder that holds copy/, probe/ and out/}
name=$1; rule=$2; fell=$3; tag=$4; cards=$5
cd $S/copy/yard || exit 1
T3R4_COURSE="$rule" T3R4_FELL="$fell" DRIVE_READS="${DRIVE_READS:-course:things standing on the course}" node probe/routes-among.ts --game delve --scales $S/probe/scales.ts#scales --runs 0 --workers ${WORKERS:-2} --out $S/out/$name/among-$tag.json --cache $S/out/$name/routes-cache --among delve_drive=$cards > $S/out/$name.among-$tag.log 2>&1
rc=$?
grep "^routes: delve_drive" $S/out/$name.among-$tag.log | cut -c1-260
grep "^| Drive Home" $S/out/$name/among-$tag.md | cut -c1-330
exit $rc
