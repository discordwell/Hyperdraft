#!/bin/bash
# tree.sh TREE SEA PLAYER...   compiled together under t/TREE: rules+cards of snapshot SEA, and the thinking of each PLAYER snapshot as src/ai/d_PLAYER
set -e
T=/tmp/depthsbal/t/$1; S=/tmp/depthsbal/s; sea=$2; shift 2; rm -rf $T; mkdir -p $T; cp -r $S/$sea/src $T/src; rm -rf $T/src/ai/depths
mods="src/engine/depths_core.py"
for p in "$@"; do d=$T/src/ai/d_$p; cp -r $S/$p/src/ai/depths $d; sed -i "s/src\.ai\.depths\b/src.ai.d_$p/g" $d/*.py; mods="$mods $(cd $T; ls src/ai/d_$p/{think,judge,combat}.py 2>/dev/null | tr '\n' ' ')"; done
B=$(mktemp -d /tmp/depthsbal-build-XXXX); cp -r $T/src $B/; cd $B
rm -rf src/cards; find . -name '*.json' -delete
MYPYC_OPT_LEVEL=2 /tmp/mypyc-venv/bin/mypyc --ignore-missing-imports $(for c in operator index union-attr misc arg-type call-overload assignment attr-defined var-annotated return-value; do echo --disable-error-code=$c; done) $mods > $T/build.log 2>&1 || { grep error: $T/build.log | head -20; tail -5 $T/build.log; exit 1; }
find . -name '*.so' -not -path './build/*' | while read f; do mkdir -p $T/$(dirname $f); cp $f $T/$f; done; rm -rf $B; find $T -name '*.so' | wc -l
