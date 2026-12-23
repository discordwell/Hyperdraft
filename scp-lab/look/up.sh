#!/bin/bash
# builds the worktree on machine 2 and serves it on 8413
cd ~/wt/mend2-scp && $LEAD/bin/far -w 2 bash -c "cd frontend && npx vite build 2>&1 | tail -1"; ssh -F $WORKERS worker2 "curl -sfm3 -o /dev/null http://127.0.0.1:8413/api/table/games && echo served" || $LEAD/bin/far -w 2 -k serve 8413 | tail -1
