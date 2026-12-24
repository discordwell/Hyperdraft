#!/bin/bash
# up.sh   this worktree's rules, with matches laid by hand, on 8995 and its page from the sources on 5995 (vite, unbuilt)
cd ~/wt/mtg; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-8995 PYTHONPATH=$HOME/wt/mtg:$HOME/lab/m15
[ "$1" = again ] && { pkill -f '[l]aid:socket_app.*8995'; sleep 1; }
curl -sfm3 -o /dev/null http://127.0.0.1:8995/api/table/games || setsid nohup timeout 5h uvicorn laid:socket_app --host 127.0.0.1 --port 8995 --log-level warning > /tmp/m15-serve.log 2>&1 < /dev/null 9>&- &
cd frontend; curl -sfm3 -o /dev/null http://127.0.0.1:5995/ || VITE_BACKEND_TARGET=http://127.0.0.1:8995 setsid nohup timeout 5h npx vite --port 5995 --strictPort --host 127.0.0.1 > /tmp/m15-vite.log 2>&1 < /dev/null 9>&- &
for p in 8995/api/table/games 5995/; do for i in $(seq 90); do curl -sfm3 -o /dev/null http://127.0.0.1:$p && { echo "$p up"; break; }; sleep 1; done; done; tail -3 /tmp/m15-serve.log
