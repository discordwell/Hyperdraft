#!/bin/bash
# up.sh: mend2-kindling's server (7661) and its page as it is written (5261), here. `up.sh server` starts only the server anew. down.sh stops them.
cd ~/wt/mend2-kindling; . ~/venv/bin/activate; export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-lessons14
[ -f /tmp/l14-server.pid ] && kill $(cat /tmp/l14-server.pid) 2>/dev/null; for i in $(seq 40); do ss -ltn | grep -q ":7661 " || break; sleep .5; done
setsid nohup python -m uvicorn src.server.main:socket_app --host 127.0.0.1 --port 7661 --timeout-graceful-shutdown 3 --log-level warning > /tmp/l14-server.log 2>&1 < /dev/null & echo $! > /tmp/l14-server.pid
[ "$1" = server ] || { cd frontend; VITE_BACKEND_TARGET=http://127.0.0.1:7661 setsid nohup npx vite --port 5261 --strictPort --host 127.0.0.1 > /tmp/l14-vite.log 2>&1 < /dev/null & echo $! > /tmp/l14-vite.pid; }
for i in $(seq 120); do curl -sfm3 -o /dev/null http://127.0.0.1:7661/api/table/games && curl -sfm3 -o /dev/null http://127.0.0.1:5261/ && { echo up after $i; exit; }; sleep 1; done; tail -5 /tmp/l14-server.log /tmp/l14-vite.log
