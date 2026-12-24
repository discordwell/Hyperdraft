#!/bin/bash
# there.sh "<shots.mjs args>" ...: on the rented machine, in the worktree: my API, the page (vite), the looks, and all of it ended again
. ~/venv/bin/activate; cd ~/wt/minecraft
python ~/lab/mc10/scene10.py 8985 > /tmp/mc10-api.log 2>&1 & a=$!
(cd frontend && exec env VITE_BACKEND_TARGET=http://127.0.0.1:8985 node node_modules/.bin/vite --port 8986 --strictPort --host 127.0.0.1 > /tmp/mc10-vite.log 2>&1) & v=$!
trap "kill $a $v 2>/dev/null" EXIT
for i in $(seq 90); do curl -s -o /dev/null http://127.0.0.1:8985/ && curl -s -o /dev/null http://127.0.0.1:8986/ && break; sleep 1; done
for run in "$@"; do case "$run" in lesson*) eval "node ~/lab/mc10/lesson.mjs 8986 ${run#lesson}";; *) eval "node ~/lab/mc10/shots.mjs 8986 $run";; esac; done
