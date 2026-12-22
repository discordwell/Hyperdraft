#!/bin/bash
# build.sh NAME [module...]   a copy of the worktree in trees/NAME, with the named modules (or combat) compiled
set -e
W=$HOME/wt/strong-mtg; T=$HOME/lab/strong-mtg/trees/$1; [ -e "$T" ] && { echo "$T exists"; exit 1; }; shift
mkdir -p $T; cp -r $W/src $W/data $W/scripts $W/tests $W/docs $W/pytest.ini $T/
B=$(mktemp -d /tmp/strong-mtg-XXXX); mods=${*:-src/ai/mtg/combat.py}
for m in $mods; do mkdir -p $B/$(dirname $m); cp $W/$m $B/$m; done; mkdir -p $B/src/ai/mtg; for d in src src/ai src/ai/mtg; do touch $B/$d/__init__.py; done
cd $B; PATH=/tmp/mypyc-venv/bin:$PATH mypyc --ignore-missing-imports $(for c in operator index union-attr misc arg-type call-overload assignment attr-defined var-annotated return-value func-returns-value; do echo --disable-error-code=$c; done) $mods 2>&1 | grep -i "error\|warning: T" || true
find . -name '*.so' -not -path './build/*' | while read f; do cp $f $T/$f; echo $f; done
