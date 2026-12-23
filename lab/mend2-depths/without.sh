#!/bin/bash
# without.sh: the new page tests against the page as it was (a copy on the machine, thrown away after)
set -e
W=~/wt/mend2-depths; T=$(mktemp -d /tmp/mend2d-old-XXXX); cp -r $W/frontend "$T/" 2>/dev/null || true
cd "$T/frontend"; for f in Board.tsx index.tsx signs.tsx board.ts Face.tsx depths.css scene/stage.ts; do cp ~/lab/mend2-depths/before/$f src/table/games/depths/$f; done
npx vitest run src/table/games/depths/page.test.tsx 2>&1 | grep -E "✓|×|FAIL|Tests|AssertionError|Error:" | head -20
echo "$T"
