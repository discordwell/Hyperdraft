#!/bin/zsh
# Stale answers on the real path: a pristine copy of the fixture is read, then its client darkens the hand with a
# filter, is built and recorded again, and the reader stage and the gate run again. stale.sh <yard>
Y=$1; cd $Y
export YARD_GFX_PORT=4871
rm -rf games/qs && cp -R games/quill games/qs && rm -rf games/qs/readers
node -e 'const fs=require("fs");const f="games/qs/game.json";const m=JSON.parse(fs.readFileSync(f,"utf8"));m.id="qs";m.title="Quill QS";m.pack.module="yard/games/qs/content/index.ts";m.client="yard/games/qs/client/index.tsx";fs.writeFileSync(f,JSON.stringify(m,null,2)+"\n")'
step() { echo "--- $1"; }
step "pristine: build, facts, readers, gate"
node packages/shell/bin/build.ts --game qs > ../logs/stale-build-1.log 2>&1; node loops/facts.ts --game qs --workers 2 > ../logs/stale-facts-1.log 2>&1; tail -1 ../logs/stale-facts-1.log | cut -c1-120
node harness/readers/stage.ts --game qs > ../logs/stale-readers-1.log 2>&1; grep -E "^bill: [0-9]+ page calls|seated|^ok|FAIL" ../logs/stale-readers-1.log
node harness/bin/yard.ts check --check screen.first-look --game qs --runs ../runs > ../logs/stale-gate-1.log 2>&1; grep -E "first-look" ../logs/stale-gate-1.log | cut -c1-200
step "the hand filtered to 12% brightness: build, facts, readers, gate"
cp games/qvf/client/plant.ts games/qs/client/plant.ts
node packages/shell/bin/build.ts --game qs > ../logs/stale-build-2.log 2>&1; node loops/facts.ts --game qs --workers 2 > ../logs/stale-facts-2.log 2>&1; tail -1 ../logs/stale-facts-2.log | cut -c1-120
node harness/readers/stage.ts --game qs > ../logs/stale-readers-2.log 2>&1; grep -E "^bill: [0-9]+ page calls|seated|^ok|FAIL|answers asked" ../logs/stale-readers-2.log
node harness/bin/yard.ts check --stage G4 --game qs --runs ../runs > ../logs/stale-gate-2.log 2>&1; grep -E "first-look|hand-veiled" ../logs/stale-gate-2.log | cut -c1-200
