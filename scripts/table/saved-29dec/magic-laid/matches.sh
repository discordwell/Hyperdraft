#!/bin/bash
# matches.sh 'GAME SIZE MOVES SEED' ...    on a rented machine: serves this tree as it is (rules as plain Python, the client live), films each, sheets into shots/own/OUT
cd "$(dirname "$0")/../.."; export MATCHES=$PWD/shots/m HYPERDRAFT_TABLE_DIR=$PWD/shots/m HYPERDRAFT_PICTURES_MADE=$HOME/hands/pictures; mkdir -p shots/m shots/own; cp scripts/own/m/* shots/m/ 2>/dev/null
free() { python3 -c 'import socket; s = socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])'; }
back=$(free) PORT=$(free); export PORT
python -m uvicorn src.server.main:socket_app --host 127.0.0.1 --port $back --log-level warning > shots/own/server.log 2>&1 & s=$!
(cd frontend && VITE_BACKEND_TARGET=http://127.0.0.1:$back exec node node_modules/vite/bin/vite.js --host 127.0.0.1 --port $PORT --strictPort) > shots/own/vite.log 2>&1 & v=$!
trap 'kill $s $v' EXIT
for _ in $(seq 60); do curl -sfm 2 -o /dev/null http://127.0.0.1:$PORT/api/table/games && break; sleep 1; done
for what in "$@"; do read -r game size moves seed <<< "$what"; echo "=== $what"; WHY=1 timeout 420 node scripts/table/lead/play.mjs "$game" "$size" "$PORT" "$moves" "$seed" 2>&1 | tail -30 | cut -c1-600; done
