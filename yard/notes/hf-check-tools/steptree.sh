#!/bin/zsh
# Runs a one-head job's steps for real, one at a time, and reads the job's tree (harness/jobs/tree.ts) before and after
# each: a step that changes the tree the job reads would split the job's head. steptree.sh <yard> <game> <logs> <step>...
Y=$1; G=$2; L=$3; shift 3
cd $Y
export YARD_GFX_PORT=4873
prev=$(node harness/jobs/tree.ts | cut -d' ' -f2)
for st in "$@"; do
  case $st in
    game) cmd=(pnpm game --game $G --workers 2) ;;
    gfx) cmd=(pnpm gfx --game $G) ;;
    gfx-input) cmd=(pnpm gfx:input --game $G) ;;
    build) cmd=(pnpm client:build --game $G) ;;
    full) cmd=(pnpm full --game $G --stage J1) ;;
    checks) cmd=(node harness/bin/yard.ts check --all --game $G --runs runs --workers 2) ;;
    *) echo "unknown $st"; continue ;;
  esac
  t0=$SECONDS
  $cmd > $L/step-$st.log 2>&1; code=$?
  now=$(node harness/jobs/tree.ts | cut -d' ' -f2)
  echo "$st: exit $code in $((SECONDS - t0)) s; tree $([[ $now == $prev ]] && echo same || echo "CHANGED: $(git diff --name-only $prev $now | head -8 | tr '\n' ' ')")"
  prev=$now
done
