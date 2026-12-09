#!/bin/zsh
# G4's real gate on a game, its screen lines. gate.sh <yard> <game> <log>
Y=$1; G=$2; L=$3
cd $Y
node harness/bin/yard.ts check --stage G4 --game $G --runs runs --workers 1 > $L 2>&1
node -e 'const v=require(process.argv[1]);for(const x of v.verdicts) if(/first-look|intro-read|hand-veiled|text-contrast|text-size|staging/.test(x.check)){console.log("  "+x.check, x.state, "examined", x.examined, "|", (x.faults??[]).slice(0,6).map(f=>f.code+" "+(f.path??"").slice(-40)+": "+f.message.slice(0,120)).join(" || ")); console.log("     ", (x.evidence??"").slice(0,330))}' $Y/runs/$G/verdicts/G4.json
