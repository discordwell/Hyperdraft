#!/bin/bash
cd ~/wt/mend2-finance && $LEAD/bin/far -w 3 bash -c "cd frontend && npx tsc --noEmit | head -20; npx vitest run src/table/games/finance src/table/heard.test.ts 2>&1 | tail -${1:-12}"
