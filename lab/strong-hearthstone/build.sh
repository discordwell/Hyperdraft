#!/bin/bash
# build.sh NAME [WORKTREE]   a copy of the worktree with Nine Fires compiled, in cc/NAME (a new name each time), here and on worker 3
set -e
W=${2:-$HOME/wt/strong-hearthstone}; T=$HOME/lab/strong-hearthstone/cc/$1; [ -e "$T" ] && { echo "$T exists"; exit 1; }
mkdir -p $T; rsync -a --exclude '*.so' --exclude __pycache__ $W/src $W/data $W/scripts $W/tests $W/docs $W/pytest.ini $T/
H=worker3; S="ssh -F $HOME/.ssh/$WORKERS $H"
$S "mkdir -p $T"; rsync -a --exclude __pycache__ -e "ssh -F $HOME/.ssh/$WORKERS" $T/ $H:$T/
$S "[ -x /tmp/mypyc-venv/bin/mypyc ] || { python3 -m venv /tmp/mypyc-venv && /tmp/mypyc-venv/bin/pip -q install mypy==2.5.0 setuptools; }; cd $T; O=/tmp/strong-hearthstone-out-$1; PATH=/tmp/mypyc-venv/bin:\$PATH python3 scripts/compile_cores.py \$O hearthstone 2>&1 | tail -3; cp -r \$O/. $T/; find . -name '*.so'; du -sm $T | cut -f1"
