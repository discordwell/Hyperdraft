#!/bin/bash
# build.sh NAME   the worktree's core, cards and bots as they are now, compiled, in ~/lab/ygo/sure/NAME (a new folder each time)
set -e
W=~/wt/yugioh; T=~/lab/ygo/sure/$1; [ ! -e $T ] || { echo "$T is there already"; exit 1; }
mkdir -p $T/src/{engine,cards/yugioh,ai/core,ai/yugioh}; cd $W
touch $T/src/__init__.py $T/src/{engine,cards,cards/yugioh,ai,ai/core}/__init__.py
cp src/engine/{yugioh_core,faults,types}.py $T/src/engine/; cp src/cards/yugioh/{core_cards,core_decks}.py $T/src/cards/yugioh/
cp src/ai/core/*.py $T/src/ai/core/; cp src/ai/yugioh/*.py src/ai/yugioh/*.json $T/src/ai/yugioh/; mkdir -p $T/src/table; cp src/table/patience.py $T/src/table/; touch $T/src/table/__init__.py
cd $T; M="src/engine/yugioh_core.py src/ai/yugioh/sense.py src/ai/yugioh/judge.py src/ai/yugioh/bot.py"; [ -e src/ai/yugioh/win.py ] && M="$M src/ai/yugioh/win.py"
/tmp/strong/venv/bin/mypyc --ignore-missing-imports $(for c in operator index union-attr misc arg-type call-overload assignment attr-defined var-annotated return-value func-returns-value; do echo --disable-error-code=$c; done) $M 2>&1 | grep -v "^running\|^gcc\|^building\|^creating\|^copying\|^x86" | tail -30
find . -name '*.so'
