#!/bin/bash
# builds the worktree on machine 1; the server on 8631 stays, or is begun
cd ~/wt/mend2-cats; F=$LEAD/bin/far
$F -w 1 bash -c "cd frontend && npx vite build 2>&1 | grep -E 'error|built' ; curl -sfm3 -o /dev/null http://127.0.0.1:8631/api/table/games && echo up || echo down" | tee /tmp/cats-up; grep -q down /tmp/cats-up && $F -w 1 -k serve 8631 | tail -2
true
