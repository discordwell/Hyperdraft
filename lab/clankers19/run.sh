#!/bin/bash
# run.sh file.js... : here, sends my lab and worktree's client over, opens one browser there through heavy, runs each file in it, closes it, brings the pictures back
S="ssh -F $HOME/.ssh/$WORKERS"; W=${W:-1}; cd ~/wt/clankers
rsync -a -R -e "$S" --exclude node_modules --exclude __pycache__ ./frontend/src ./src worker$W:wt/clankers/
rsync -a -R -e "$S" --exclude count --exclude out --exclude kept ~/lab/./clankers19 worker$W:lab/
f=(); for x in "$@"; do f+=("$(basename $x)"); done
$S worker$W "cd ~/lab/clankers19 && ${FIRST:+HEAVY_FIRST=1} ~/bin/heavy bash inside.sh ${f[*]}" 2>&1 | cut -c1-3000
mkdir -p ~/lab/clankers19/out; rsync -a -e "$S" "worker$W:lab/clankers19/out/" ~/lab/clankers19/out/
