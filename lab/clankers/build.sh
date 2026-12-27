#!/bin/bash
# build.sh NAME   a compiled lab copy of the worktree as it is now, in ~/lab/clankers/cc/NAME
set -e
W=~/wt/clankers-balance; T=~/lab/clankers/cc/$1; rm -rf $T; mkdir -p $T/src/{engine,cards/clankers,ai/core,ai/clankers} $T/scripts; cd $W
touch $T/src/__init__.py $T/src/{engine,cards,cards/clankers,ai,ai/core}/__init__.py
cp src/engine/{clankers_core,faults}.py $T/src/engine/; cp -r src/cards/clankers/CLAN $T/src/cards/clankers/; : > $T/src/cards/clankers/CLAN/__init__.py
cp src/ai/core/{port,seeds}.py $T/src/ai/core/; cp src/ai/clankers/* $T/src/ai/clankers/ 2>/dev/null || true; rm -f $T/src/ai/clankers/registry.py
cp scripts/compile_cores.py $T/scripts/; find $T -name __pycache__ -prune -exec rm -rf {} +
[ "$2" = plain ] && exit
cd $T; V=/tmp/mypyc-venv; [ -x $V/bin/mypyc ] || { python3 -m venv $V && $V/bin/pip -q install mypy==2.5.0 setuptools; }
M="src/engine/clankers_core.py src/ai/clankers/bot.py"; [ -e src/ai/clankers/judge.py ] && M="$M src/ai/clankers/judge.py"
PATH=$V/bin:$PATH mypyc --ignore-missing-imports $(for c in operator index union-attr misc arg-type call-overload assignment attr-defined var-annotated return-value; do echo --disable-error-code=$c; done) $M 2>&1 | grep -E "error" || true
rm -rf build; find . -name '*.so'
