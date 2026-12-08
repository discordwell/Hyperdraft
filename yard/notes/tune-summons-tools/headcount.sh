#!/bin/zsh
# Head counts on a tree's own sim (tune-summons, 2026-12-06): RUNS dev seeds (default 300) in 8 slices, one
# configuration, the sim flags given after the name. Writes $OUT/hc-<name>.json.
#   TREE=/path/to/yard OUT=/some/dir ./headcount.sh expert-hard --skill expert --hard
#   node headcount-summary.ts $OUT/hc-expert-hard.json
HERE=${0:a:h}
TREE=${TREE:?set TREE to a yard directory}
OUT=${OUT:?set OUT to a directory for the results}
RUNS=${RUNS:-300}
name=$1; shift
mkdir -p $OUT
per=$(( (RUNS + 7) / 8 ))
for i in 0 1 2 3 4 5 6 7; do
  from=$(( i * per )); n=$per; (( from + n > RUNS )) && n=$(( RUNS - from ))
  (( n <= 0 )) && continue
  node $HERE/headcount.ts --tree $TREE --from $from --runs $n --out $OUT/hcpart-$name-$i.json "$@" 2>/dev/null &
done
wait
node -e "const fs=require('fs');let a=[];for(let i=0;i<8;i++){const p='$OUT/hcpart-$name-'+i+'.json';if(fs.existsSync(p)){a=a.concat(JSON.parse(fs.readFileSync(p)));fs.unlinkSync(p)}}fs.writeFileSync('$OUT/hc-$name.json',JSON.stringify(a));console.log('$name',a.length,'fights')"
