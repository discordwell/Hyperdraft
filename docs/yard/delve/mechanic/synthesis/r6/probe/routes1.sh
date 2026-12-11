#!/bin/sh
# routes1.sh NAME 'RULE-JSON' [SEED]: the trunk's routes measure under a rule, one seed; prints the scalers' lines.
S=$(cd "$(dirname "$0")/.." && pwd)
name=$1; rule=$2; seed=${3:-1}
mkdir -p $S/out/routes/$name
cd $S/copy/yard && T3R5_COURSE="$rule" node packages/discover/bin/routes.ts --game delve --runs 0 --workers 2 --seed $seed --cache $S/out/routes/$name/cache --out $S/out/routes/$name/s$seed.json > $S/out/routes/$name/s$seed.log 2>&1
grep "^routes: delve_" $S/out/routes/$name/s$seed.log | cut -c1-260
sed -n '/## In short/,/## Scalers/p' $S/out/routes/$name/s$seed.md | head -7
