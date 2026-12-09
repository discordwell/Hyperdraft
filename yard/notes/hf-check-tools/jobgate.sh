#!/bin/zsh
# The stage's real gate, its one-head line: jobgate.sh <yard> <runs> <game> <stage>
Y=$1; R=$2; G=$3; S=$4
cd $Y
node harness/bin/yard.ts check --stage $S --game $G --runs $R --workers 1 > /dev/null 2>&1
node -e 'const v=require(process.argv[1]);for(const x of v.verdicts) if(x.check==="jobs.one-head"){console.log("    gate: "+x.state, (x.faults??[]).map(f=>f.code+": "+f.message.slice(0,150)).join(" || ")); console.log("     ", x.evidence.slice(0,260))}' $R/$G/verdicts/$S.json
