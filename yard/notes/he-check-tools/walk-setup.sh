#!/bin/zsh
# The checker's scratch clone (the HE check: walk-setup.sh <worktree>, then node walk-drive.ts <this folder> walk with DRY_REAL_GATES=1 DRY_REAL_WORK=1): a bare remote and a sparse trunk checkout of the source branch, a fixture game made by
# `yard new`, the theme phase's stand-in (the client copied from the template, the art named), stub loops, and the
# run's state set just after stop 1.
set -e
D=${0:A:h}
SRC=${1:?the checkout to walk, a path to a worktree of the branch}
export GIT_CONFIG_GLOBAL=$D/gitconfig GIT_CONFIG_NOSYSTEM=1 GIT_LFS_SKIP_SMUDGE=1
rm -rf $D/verdicts $D/real.jsonl $D/repo $D/lanes $D/remote.git $D/claude $D/blind $D/briefs $D/probe-runs $D/inbox $D/walk.log $D/gates.jsonl $D/jobs.jsonl $D/bench.json
cd $D
git clone -q --bare --shared $SRC remote.git
git -C remote.git branch -f main $(git -C $SRC rev-parse HEAD)
git -C remote.git symbolic-ref HEAD refs/heads/main
git clone -q --shared --no-checkout remote.git repo
cd repo && git sparse-checkout set --cone yard docs/yard scripts/roguelike && git checkout -q main
(cd yard && pnpm install --frozen-lockfile --offline >/dev/null)
cd $D && node walk-drive.ts $D setup | tail -3
cd $D/repo && mkdir -p yard/games/wick/client && cp yard/harness/scaffold/client/*.tsx yard/harness/scaffold/client/*.ts yard/harness/scaffold/client/tsconfig.json yard/games/wick/client/
node -e '
const fs=require("fs");const f="yard/games/wick/game.json";const m=JSON.parse(fs.readFileSync(f,"utf8"));
m.client="yard/games/wick/client/index.tsx";
m.art={run:"art-runs/yard-wick",style:"print",references:"docs/yard/wick/style/references.json",table:"content"};
fs.writeFileSync(f,JSON.stringify(m,null,2)+"\n");'
git add yard/games/wick && git commit -qm "dry(fx): the theme phase's stand-in: the client copied from the template (T7), the art named (T6)" && git push -q origin main
node -e '
const fs=require("fs");const c=process.argv[1]+"/yard/lanes.json";
const j=JSON.parse(fs.readFileSync(c,"utf8"));
const stub={cmd:["node","-e","0"],budget:600,what:"a stub loop (the dry run)"};
j.loops={gameplay:stub,graphics:stub,words:stub,harness:stub};j.install=null;j.play=null;j.renew=["true"];j.standing=[];
j.bench={threads:1,units:200000,file:process.argv[2]+"/bench.json",load:{total:0,own:0,outside:0,ownProcs:0}};
fs.writeFileSync(c,JSON.stringify(j,null,2)+"\n");' "$(git rev-parse --path-format=absolute --git-common-dir)" "$D"
node $D/walk-state-after-stop1.mjs $D | tail -1 | cut -c1-120
echo "setup done at $(git log --oneline -1)"
