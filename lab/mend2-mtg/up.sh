#!/bin/bash
# up.sh : builds the worktree on machine 2 and restarts the laid server (8471)
cd ~/wt/mend2-mtg; $LEAD/bin/far -w 2 bash -c 'cd frontend && npx vite build 2>&1 | tail -1; pkill -f "[p]ort 8471( |$)"; true' 2>&1 | grep -v "MEMORY\|If one"; $LEAD/bin/far -w 2 -k -s ~/lab/mend2-mtg ~/lab/mend2-mtg/srv.sh 8471 2>&1 | grep "left"
