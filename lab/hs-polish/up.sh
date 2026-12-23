#!/bin/bash
# builds the worktree on machine 3 and serves the laid-out scenes at port 8391
cd ~/wt/mend2-hearthstone; F=$LEAD/bin/far
$F -w 3 bash -c "cd frontend && npx vite build 2>&1 | tail -1; pkill -f '[s]cenes.py 8391'; true" && $F -w 3 -s ~/lab/hs-polish -k python ~/lab/hs-polish/scenes.py 8391
