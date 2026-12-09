#!/bin/zsh
# The stage's real gate on a planted job result, the one-head line and its faults. jobgate.sh <yard> <runs> <game> <stage|all>
Y=$1; R=$2; G=$3; S=$4
cd $Y
if [[ $S == all ]]; then node harness/bin/yard.ts check --check jobs.one-head --game $G --runs $R > ../logs/jobgate.log 2>&1; V=$R/$G/verdicts/check.jobs.one-head.json
else node harness/bin/yard.ts check --stage $S --game $G --runs $R > ../logs/jobgate.log 2>&1; V=$R/$G/verdicts/$S.json; fi
echo "  gate exit $?: $(grep -E 'one-head' ../logs/jobgate.log | sed 's/  */ /g' | cut -c1-200)"
node -e 'const v=require(process.argv[1]);for(const x of v.verdicts) if(x.check==="jobs.one-head"){for(const f of x.faults??[]) console.log("    ", f.code, "|", f.message.slice(0,170)); console.log("     evidence:", x.evidence.slice(0,400))}' $V
