#!/bin/bash
cd ~/wt/depths/frontend
npx tsc --noEmit -p . 2>&1 | head
npx vitest run src/table/games/depths 2>&1 | grep -E "✓|×|passed|failed|Error" | head -20
cp src/table/games/depths/Board.tsx /tmp/dmend/Board.keep
grep -v 'className="dp-open"' /tmp/dmend/Board.keep > src/table/games/depths/Board.tsx
echo WITHOUT; npx vitest run src/table/games/depths/drag.test.tsx 2>&1 | grep -E "✓|×|passed|failed" | head
cp /tmp/dmend/Board.keep src/table/games/depths/Board.tsx
