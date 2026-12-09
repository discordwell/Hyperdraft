#!/bin/zsh
# The reader stage twice on each game (the answers of the first set aside before the second), and the gate after each.
# readers-twice.sh <yard> <question> <game>...
Y=$1; Q=$2; shift 2
cd $Y
export YARD_GFX_PORT=4871
CHECK=screen.first-look; [[ $Q == intro ]] && CHECK=screen.intro-read; [[ $Q == staging ]] && CHECK=screen.staging
for g in "$@"; do
  for n in 1 2; do
    mkdir -p ../pics/$g-$Q-$n
    YARD_READER_KEEP=$PWD/../pics/$g-$Q-$n node harness/readers/stage.ts --game $g --question $Q > ../logs/readers-$g-$Q-$n.log 2>&1
    echo "=== $g $Q run $n: exit $? $(grep -E 'seated|replaced|^ok|FAIL' ../logs/readers-$g-$Q-$n.log | tr '\n' ' ' | cut -c1-400)"
    node harness/bin/yard.ts check --check $CHECK --game $g --runs ../runs --workers 1 > ../logs/gate-$g-$Q-$n.log 2>&1
    grep -E "^  (pass|fail|untrusted)" ../logs/gate-$g-$Q-$n.log | cut -c1-300
    cp games/$g/readers/answers.jsonl ../logs/answers-$g-$Q-$n.jsonl 2>/dev/null
    node -e '
      const fs=require("fs");const lines=fs.readFileSync(process.argv[1],"utf8").trim().split("\n").map(l=>JSON.parse(l)).filter(a=>a.question===process.argv[2]);
      for(const a of lines) console.log("   ", a.reader, a.key, JSON.stringify(a.answer));' games/$g/readers/answers.jsonl $Q
    # Set this run's answers aside: the next run asks every page again (the calibration of this build stays).
    node -e '
      const fs=require("fs");const f=process.argv[1];const keep=fs.readFileSync(f,"utf8").trim().split("\n").filter(l=>l!==""&&JSON.parse(l).question!==process.argv[2]);
      fs.writeFileSync(f, keep.length? keep.join("\n")+"\n" : "");' games/$g/readers/answers.jsonl $Q
  done
done
