#!/bin/bash
# build.sh NAME [WORKTREE]   a copy of the worktree with Clankers compiled, in cc/NAME (a new name each time)
set -e
W=${2:-$HOME/wt/strong-clankers}; T=$HOME/lab/strong-clankers/cc/$1; [ -e "$T" ] && { echo "$T exists"; exit 1; }
mkdir -p $T; rsync -a --exclude '*.so' --exclude __pycache__ $W/src $W/data $W/scripts $W/tests $W/docs $W/pytest.ini $T/
cd $T; V=/tmp/mypyc-venv; O=/tmp/strong-clankers-out-$1
PATH=$V/bin:$PATH python3 scripts/compile_cores.py $O clankers 2>&1 | tail -3
cp -r $O/. $T/; find . -name '*.so'; du -sm $T | cut -f1
