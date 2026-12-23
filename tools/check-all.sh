#!/bin/bash
# [TREE=play] check-all.sh: every check of ~/w/foes, or of another checkout there, on the commit that stands, at once; prints the counts and what failed.
T=${TREE:-foes}; cd ~/w/$T/yard; git log --oneline -1; git status --short | head -5
g() { grep -E "×|FAIL|Tests |AssertionError|Error:" $1 | cut -c1-220 | head -${2:-25}; }
(a=$(find games/mothlight -name tsconfig.json -not -path "*/node_modules/*" -printf '%h\n' | xargs -P 3 -I{} npx tsc --noEmit -p {} 2>&1 | head -12); echo "types: ${a:-clean}") &
(npx vitest run --maxWorkers=3 --project "game*" --tags-filter "!sweep" games/mothlight/test > /tmp/r-$T.txt 2>&1; echo "rules:"; g /tmp/r-$T.txt) &
(cd games/mothlight/client && npx vitest run --maxWorkers=2 > /tmp/c-$T.txt 2>&1; echo "pages:"; g /tmp/c-$T.txt) &
[ "$1" = noshell ] || (cd packages/shell && npx vitest run --config vitest.config.ts --maxWorkers=3 > /tmp/s-$T.txt 2>&1; echo "shell:"; g /tmp/s-$T.txt 12) &
(node packages/wiki/bin/check.ts --game mothlight 2>&1 | tail -1 | sed 's/^/wiki: /') &
wait; echo checked
