#!/bin/zsh
# Build each planted game, write its facts, and run G4's gate on it. facts-all.sh <yard> <id>...
Y=$1; shift
cd $Y
export YARD_GFX_PORT=4871
for g in "$@"; do
  echo "=== $g"
  node packages/shell/bin/build.ts --game $g > ../logs/build-$g.log 2>&1 || { echo "build failed"; tail -5 ../logs/build-$g.log; continue; }
  node loops/facts.ts --game $g --workers 2 > ../logs/facts-$g.log 2>&1; echo "facts exit $?: $(tail -1 ../logs/facts-$g.log | cut -c1-200)"
  node harness/bin/yard.ts check --stage G4 --game $g --runs ../runs --workers 1 > ../logs/g4-$g.log 2>&1
  grep -E "text-size|hand-veiled|pending-choice|covered|clipping|glyphs|words-at-rest" ../logs/g4-$g.log
done
