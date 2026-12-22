#!/bin/bash
# build the worktree and serve it on 8231 (far)
cd ~/wt/scp
$LEAD/bin/far bash -c "cd frontend && (npx tsc --noEmit -p . 2>&1 | head -20) && npx vite build 2>&1 | tail -1; pkill -f '[p]ort 8231'; true" && $LEAD/bin/far -k serve 8231 | tail -1
