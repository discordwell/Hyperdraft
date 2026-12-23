#!/bin/bash
# newest main, built and served again on 9660; both browsers stay
cd ~/wt/server-look-3 && git fetch -q origin cards/main && git merge --ff-only origin/cards/main 2>&1 | tail -1; git log -1 --format='%h %cI %s'
$LEAD/bin/far -w 0 bash -c "cd frontend && npx vite build 2>&1 | tail -1"
pkill -f '[p]ort 9660( |$)'; sleep 1; setsid nohup $LEAD/bin/serve 9660 >> ~/lab/critic7/a/serve.log 2>&1 &
for i in $(seq 60); do curl -sfm3 -o /dev/null http://127.0.0.1:9660/api/table/games && break; sleep 1; done; echo served
