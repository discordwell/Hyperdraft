#!/bin/bash
# there.sh "<shots.mjs args>" ["<shots.mjs args>" ...]: on the rented machine, in the worktree: my API, the page (vite), the looks, and all of it ended again
. ~/venv/bin/activate; cd ~/wt/mend2-minecraft
python ~/lab/mc9/scene9.py 8975 > /tmp/mc9-api.log 2>&1 & a=$!
(cd frontend && exec env VITE_BACKEND_TARGET=http://127.0.0.1:8975 node node_modules/.bin/vite --port 8976 --strictPort --host 127.0.0.1 > /tmp/mc9-vite.log 2>&1) & v=$!
trap "kill $a $v 2>/dev/null" EXIT
for i in $(seq 90); do curl -s -o /dev/null http://127.0.0.1:8975/ && curl -s -o /dev/null http://127.0.0.1:8976/ && break; sleep 1; done
for run in "$@"; do eval "node ~/lab/mc9/shots.mjs 8976 $run"; done
