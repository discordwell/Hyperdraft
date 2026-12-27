#!/bin/bash
# serve.sh <port>: builds this worktree's client and serves it anew with the scenes
cd ~/wt/clankers; . ~/venv/bin/activate; L=~/lab/clankers15
(cd frontend && npx vite build 2>&1 | tail -1); pkill -f "[p]ort $1( |\$)"; sleep 1; setsid nohup timeout 3h bash $L/scenes.sh $1 > /tmp/clk15-serve.log 2>&1 < /dev/null 9>&- &
sleep 1; for i in $(seq 40); do curl -sfm3 -o /dev/null http://127.0.0.1:$1/api/table/games && break; sleep 1; done; echo "served $(date -u +%H:%M)"
