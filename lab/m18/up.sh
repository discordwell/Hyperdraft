#!/bin/bash
# up.sh   this worktree's rules, with matches laid by hand, on 8997 and its page from the sources on 5997 (vite, unbuilt)
cd ~/wt/mtg; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-8997 PYTHONPATH=$HOME/wt/mtg:$HOME/lab/m18
[ "$1" = again ] && { pkill -f '[l]aid:socket_app.*8997'; sleep 1; }
curl -sfm3 -o /dev/null http://127.0.0.1:8997/api/table/games || setsid nohup timeout 5h uvicorn laid:socket_app --host 127.0.0.1 --port 8997 --log-level warning > /tmp/m18-serve.log 2>&1 < /dev/null 9>&- &
cd frontend; curl -sfm3 -o /dev/null http://127.0.0.1:5997/ || VITE_BACKEND_TARGET=http://127.0.0.1:8997 setsid nohup timeout 5h npx vite --port 5997 --strictPort --host 127.0.0.1 > /tmp/m18-vite.log 2>&1 < /dev/null 9>&- &
for p in 8997/api/table/games 5997/; do for i in $(seq 400); do curl -sfm3 -o /dev/null http://127.0.0.1:$p && { echo "$p up"; break; }; sleep 1; done; done; tail -3 /tmp/m18-serve.log
