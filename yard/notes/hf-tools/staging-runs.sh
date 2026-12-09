#!/bin/zsh
# The staging question's reader stage three times on a game, the answers and calibrations of each run set aside before
# the next: staging-runs.sh <yard> <game> <logs>
Y=$1; G=$2; L=$3; cd $Y
export YARD_GFX_PORT=4881
for i in 1 2 3; do
  node harness/readers/stage.ts --game $G --question staging --recalibrate > $L/staging-$G-$i.log 2>&1
  echo "run $i exit $?"
  mkdir -p $L/staging-$G-$i.readers && cp games/$G/readers/* $L/staging-$G-$i.readers/ 2>/dev/null
  node harness/bin/yard.ts check --check screen.staging --game $G --runs $L/runs > $L/staging-gate-$G-$i.log 2>&1
  rm -f games/$G/readers/answers.jsonl games/$G/readers/calibration.json
done
