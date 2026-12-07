#!/bin/zsh
# The Hard anchor (tune-summons, 2026-12-06): whole runs on a tree's own sim, 300 dev seeds in 8 slices, for each of
# expert and mid on Hard and Regular, one configuration at a time. Writes hub-<skill>-<difficulty>.json beside OUT.
#   TREE=/path/to/yard OUT=/some/dir ./anchor.sh ; node summarize.ts $OUT/hub-expert-hard.json "expert Hard"
HERE=${0:a:h}
TREE=${TREE:?set TREE to a yard directory}
OUT=${OUT:?set OUT to a directory for the results}
mkdir -p $OUT
for cfg in "expert hard" "mid hard" "expert regular" "mid regular"; do
  set -- ${=cfg}
  sk=$1; diff=$2
  hf=""; [[ $diff == hard ]] && hf="--hard"
  for i in 0 1 2 3 4 5 6 7; do
    from=$(( i * 38 )); n=38; [[ $i == 7 ]] && n=$(( 300 - from ))
    node $HERE/anchor.ts --tree $TREE --skill $sk $hf --from $from --runs $n --out $OUT/part-$sk-$diff-$i.json 2>/dev/null &
  done
  wait
  node -e "const fs=require('fs');let a=[];for(let i=0;i<8;i++)a=a.concat(JSON.parse(fs.readFileSync('$OUT/part-$sk-$diff-'+i+'.json')));fs.writeFileSync('$OUT/hub-$sk-$diff.json',JSON.stringify(a));console.log('$sk $diff',a.length)"
done
