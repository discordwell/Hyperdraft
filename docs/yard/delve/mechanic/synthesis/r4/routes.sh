#!/bin/sh
# routes.sh NAME 'JSON of course keys' [FELL JSON] [extra flags]: pnpm discover:routes on the scratch copy under a rule.
# The rule reaches the tool through T3R4_COURSE (the tool has no --set); the meadow's sizes through T3R4_FELL.
S=${T3R4:?set T3R4 to the scratch folder that holds copy/, probe/ and out/}
name=$1; rule=$2; fell=${3:-{\}}; shift 3 2>/dev/null
cd $S/copy/yard || exit 1
T3R4_COURSE="$rule" T3R4_FELL="$fell" DRIVE_READS="${DRIVE_READS:-course:things standing on the course}" node packages/discover/bin/routes.ts --game delve --scales $S/probe/scales.ts#scales --runs ${RUNS:-0} --workers ${WORKERS:-2} --out $S/out/$name/routes.json "$@" > $S/out/$name.log 2>&1
rc=$?
grep "^routes: delve_\|starting by themselves" $S/out/$name.log | cut -c1-260
sed -n '/## In short/,/## Scalers/p' $S/out/$name/routes.md | head -6
sed -n '/## Routes/,/## Whole/p' $S/out/$name/routes.md
exit $rc
