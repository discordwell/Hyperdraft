#!/bin/bash
# build.sh   the parts the lab needs, copied from the worktree and compiled, in /tmp/strong/cy
set -e
W=~/wt/strong; T=/tmp/strong/cy; mkdir -p $T; cd $W
rm -f $T/*.so; rm -rf $T/src $T/build $T/scripts
mkdir -p $T/src/{engine,cards,ai/core,ai/hearthstone} $T/scripts/table
touch $T/src/__init__.py $T/src/engine/__init__.py $T/src/cards/__init__.py $T/src/ai/__init__.py
cp src/engine/hearthstone_core.py $T/src/engine/; cp -r src/cards/hearth $T/src/cards/; cp src/ai/core/{port,seeds}.py $T/src/ai/core/; touch $T/src/ai/core/__init__.py
cp src/ai/hearthstone/* $T/src/ai/hearthstone/ 2>/dev/null || true; cp scripts/table/hearth_learn.py $T/scripts/table/
cd $T; /tmp/strong/cc.sh src/engine/hearthstone_core.py src/ai/hearthstone/{bot,judge,master}.py | grep -E "error:" || true
rm -rf build; ls src/ai/hearthstone/*.so | wc -l
