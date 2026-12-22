#!/bin/bash
# build.sh NAME   (on the worker, called by sync.sh) compiles /tmp/suredepths/t-NAME in place
set -e
T=/tmp/suredepths/t-$1; cd $T
find . -name '*.so' -delete
. /tmp/mypyc-venv/bin/activate
W=$(mktemp -d /tmp/sdc-XXXX)
M="src/engine/depths_core.py src/ai/depths/judge.py src/ai/depths/think.py src/ai/depths/exact.py src/ai/depths_old/judge.py src/ai/depths_old/think.py"
[ -f src/ai/depths/win.py ] && M="$M src/ai/depths/win.py"
for m in $M; do mkdir -p $W/$(dirname $m); cp $m $W/$m; done
touch $W/src/__init__.py $W/src/engine/__init__.py $W/src/ai/__init__.py $W/src/ai/depths/__init__.py $W/src/ai/depths_old/__init__.py
cd $W
F=""; for c in operator index union-attr misc arg-type call-overload assignment attr-defined var-annotated return-value func-returns-value; do F="$F --disable-error-code=$c"; done
mypyc --ignore-missing-imports $F $M > build.log 2>&1 || { grep -E "error|Error" build.log | head -20; exit 1; }
find . -name '*.so' -not -path './build/*' | while read f; do mkdir -p $T/$(dirname $f); cp $f $T/$f; done
find $T -name '*.so' | wc -l
