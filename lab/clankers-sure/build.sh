#!/bin/bash
# build.sh NAME [WORKTREE]   a compiled copy of the worktree's Clankers as it is now, in cc/NAME (a new name each time)
set -e
W=${2:-$HOME/wt/clankers}; T=$HOME/lab/clankers-sure/cc/$1; [ -e "$T" ] && { echo "$T exists"; exit 1; }
mkdir -p $T/src/{engine,cards/clankers,ai/core,ai/clankers,table} $T/scripts; cd $W
touch $T/src/__init__.py $T/src/{engine,cards,cards/clankers,ai,ai/core,table}/__init__.py
cp src/engine/{clankers_core,faults}.py $T/src/engine/; cp -r src/cards/clankers/CLAN $T/src/cards/clankers/; : > $T/src/cards/clankers/CLAN/__init__.py
cp src/ai/core/{port,seeds}.py $T/src/ai/core/; cp src/ai/clankers/*.py src/ai/clankers/*.json $T/src/ai/clankers/; cp src/table/patience.py $T/src/table/
cp scripts/compile_cores.py $T/scripts/
cp $HOME/lab/clankers-sure/exact.py $T/src/ai/clankers/
cd $T; V=/tmp/mypyc-venv; [ -x $V/bin/mypyc ] || { python3 -m venv $V && $V/bin/pip -q install mypy==2.5.0 setuptools; }
M="src/engine/clankers_core.py src/ai/clankers/judge.py src/ai/clankers/bot.py src/ai/clankers/exact.py $([ -e src/ai/clankers/win.py ] && echo src/ai/clankers/win.py || true)"
PATH=$V/bin:$PATH mypyc --ignore-missing-imports $(for c in operator index union-attr misc arg-type call-overload assignment attr-defined var-annotated return-value func-returns-value; do echo --disable-error-code=$c; done) $M 2>&1 | grep -E " error: |Error" || true
find . -name '*.so'
