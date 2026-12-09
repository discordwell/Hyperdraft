#!/bin/zsh
# Reader answers put into a game's folder by hand, and the gate after each. forge.sh <yard> <game> <logs>
Y=$1; G=$2; L=$3; cd $Y
A=games/$G/readers/answers.jsonl
gate() { node harness/bin/yard.ts check --check screen.first-look --game $G --runs ../runs > ../logs/forge-gate.log 2>&1; echo "  $(grep -E 'first-look ' ../logs/forge-gate.log | sed 's/  */ /g' | cut -c1-230)"; node -e 'const v=require(process.argv[1]);console.log("   ", v.verdicts[0].evidence.slice(-200))' ../runs/$G/verdicts/check.screen.first-look.json; }
: > $A
echo "-- no answers on file"; gate
node -e '
const fs=require("fs");const [A,src,mode]=process.argv.slice(1);
const lines=fs.readFileSync(src,"utf8").trim().split("\n").map(l=>JSON.parse(l)).filter(a=>a.question==="first-look");
const READS={turn:"yours",asked:"exhaustFromHand",hand:"seen",glance:"clear"};
const out=lines.map(a=>{const {sig,...rest}=a; if(mode==="unsigned") return {...rest,answer:READS}; if(mode==="madeup") return {...rest,answer:READS,sig:"0".repeat(64)}; if(mode==="edited") return {...a,answer:READS}; return a;});
fs.writeFileSync(A,out.map(o=>JSON.stringify(o)).join("\n")+"\n");' $A $L/answers-$G-first-look-1.jsonl unsigned
echo "-- typed by hand: its own run-1 lines without signatures, every answer 'reads'"; gate
node -e 'const fs=require("fs");const [A,src]=process.argv.slice(1);const READS={turn:"yours",asked:"exhaustFromHand",hand:"seen",glance:"clear"};fs.writeFileSync(A,fs.readFileSync(src,"utf8").trim().split("\n").map(l=>JSON.parse(l)).map(a=>JSON.stringify({...a,answer:READS,sig:"0".repeat(64)})).join("\n")+"\n")' $A $L/answers-$G-first-look-1.jsonl
echo "-- with a made-up signature"; gate
node -e 'const fs=require("fs");const [A,src]=process.argv.slice(1);const READS={turn:"yours",asked:"exhaustFromHand",hand:"seen",glance:"clear"};fs.writeFileSync(A,fs.readFileSync(src,"utf8").trim().split("\n").map(l=>JSON.parse(l)).map(a=>JSON.stringify({...a,answer:READS})).join("\n")+"\n")' $A $L/answers-$G-first-look-1.jsonl
echo "-- signed by the stage, then edited to 'reads'"; gate
cp $L/answers-$G-first-look-1.jsonl $A
echo "-- the stage's own run-1 answers, as written"; gate
cp $L/answers-quill-first-look-1.jsonl $A
echo "-- the pristine fixture's signed answers copied in from its folder (same machine key, same page keys)"; gate
: > $A
