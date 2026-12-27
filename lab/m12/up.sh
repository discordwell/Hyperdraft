#!/bin/bash
# up.sh [machine] : laid matches (7512) and the client as it is written (5212), from ~/wt/mtg
cd ~/wt/mtg; . ~/venv/bin/activate
pkill -f '[l]aidall:socket_app --port 7512'; [ -n "$VITE" ] && pkill -f '[v]ite --port 5212'
HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-m12 PYTHONPATH=~/lab/m12:. setsid nohup python -m uvicorn laidall:socket_app --port 7512 --log-level warning > ~/lab/m12/server.log 2>&1 < /dev/null &
curl -s -m2 -o /dev/null http://127.0.0.1:5212 || (cd frontend && VITE_BACKEND_TARGET=http://127.0.0.1:7512 setsid nohup npx vite --port 5212 --strictPort --host 127.0.0.1 > ~/lab/m12/vite.log 2>&1 < /dev/null &)
sleep 12; tail -n 3 ~/lab/m12/server.log; tail -n 4 ~/lab/m12/vite.log
