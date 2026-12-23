#!/bin/bash
# up.sh : here, laid matches (7498) and the client as it is written (5195)
cd ~/wt/mend2-draft; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-m7 PYTHONPATH=~/lab/m7:.
setsid nohup python -m uvicorn laidall:socket_app --port 7498 --log-level warning > /tmp/m7-server.log 2>&1 < /dev/null & echo $! > /tmp/m7-server.pid
cd frontend; VITE_BACKEND_TARGET=http://127.0.0.1:7498 setsid nohup node node_modules/.bin/vite --port 5195 --strictPort --host 127.0.0.1 > /tmp/m7-vite.log 2>&1 < /dev/null & echo $! > /tmp/m7-vite.pid
