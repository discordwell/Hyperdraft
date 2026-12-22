#!/bin/bash
# build.sh NAME   the compiled lab copy of the worktree as it is now, in ~/lab/hs-NAME (judge.json, cards, core, bot)
set -e
W=~/wt/hearthstone-balance; T=~/lab/hs-$1; mkdir -p $T; cd $W
find $T -name '*.so' -delete; rm -rf $T/src $T/scripts
mkdir -p $T/src/{engine,cards,ai/core,ai/hearthstone} $T/scripts/table
touch $T/src/__init__.py $T/src/{engine,cards,ai,ai/core}/__init__.py
cp src/engine/{hearthstone_core,faults}.py $T/src/engine/; cp -r src/cards/hearth $T/src/cards/; cp src/ai/core/{port,seeds}.py $T/src/ai/core/
cp src/ai/hearthstone/* $T/src/ai/hearthstone/ 2>/dev/null || true; cp scripts/table/hearth_learn.py $T/scripts/table/
rm -f $T/src/ai/hearthstone/registry.py; find $T -name __pycache__ -prune -exec rm -rf {} +
cd $T; /tmp/strong/cc.sh src/engine/hearthstone_core.py src/ai/hearthstone/{bot,judge}.py | grep -E "error:" || true
rm -rf build; find . -name '*.so' | wc -l
