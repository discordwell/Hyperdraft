#!/bin/bash
# sync.sh NAME [OLDREV]   the worktree as it lies, with the old bot of OLDREV beside it as src/ai/depths_old, compiled on machine 3
n=$1; rev=${2:-06c58e80c}; L=/tmp/suredepths; T=$L/t-$n; W=~/wt/depths; S="ssh -F $HOME/.ssh/$WORKERS"; H=worker3
mkdir -p $T; rsync -a --delete --exclude __pycache__ --exclude '*.so' --exclude src/ai/depths_old --exclude src/ai/depths/exact.py $W/{src,data,scripts,tests,docs,pytest.ini,Dockerfile} $T/
mkdir -p $T/src/ai/depths_old; for f in __init__ bot judge port registry think; do git -C $W show $rev:src/ai/depths/$f.py | sed 's/src\.ai\.depths\b/src.ai.depths_old/g' > $T/src/ai/depths_old/$f.py; done
git -C $W show $rev:src/ai/depths/judge.json > $T/src/ai/depths_old/judge.json
cp $L/exact.py $T/src/ai/depths/exact.py
$S $H "mkdir -p $L/out"; rsync -a --delete --exclude '*.so' --exclude __pycache__ -e "$S" $T/ $H:$T/; rsync -a -e "$S" $L/*.py $L/*.sh $H:$L/
$S $H "bash $L/build.sh $n"
