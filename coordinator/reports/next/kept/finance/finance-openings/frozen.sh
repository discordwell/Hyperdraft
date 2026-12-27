#!/bin/bash
# snap.sh NAME [worktree]   freeze the worktree's finance code in /tmp/finopen/snap/NAME (a new folder), compiled as the site has it
d=/tmp/finopen/snap/$1; [ -e $d ] && { echo "$d is there"; exit 1; }; mkdir -p $d; cd ${2:-~/wt/finance-openings}
rsync -a --exclude=__pycache__ --exclude=fina --exclude=finm -R src/engine/finance_core.py src/engine/faults.py src/ai/finance src/ai/core src/cards/finance src/table/patience.py $d/
for p in src src/engine src/cards src/cards/finance src/ai src/ai/core src/table; do : > $d/$p/__init__.py; done
cd $d; M="src/engine/finance_core.py"; for m in worth judge search win mind; do M="$M src/ai/finance/$m.py"; done
PATH=/tmp/mypyc-venv/bin:$PATH nice -n 10 /tmp/mypyc-venv/bin/mypyc --cache-dir=/dev/null --ignore-missing-imports $(for c in operator index union-attr misc arg-type call-overload assignment attr-defined var-annotated return-value func-returns-value; do echo --disable-error-code=$c; done) $M 2>&1 | grep -A3 "rror:" | head -20
find $d -name '*.so' | wc -l
