#!/bin/bash
# backend with positions 8771, dev page 8772
cd ~/wt/pokemon; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-8771
(setsid nohup python ~/lab/pk10/srv/posserve.py 8771 > /tmp/pk10-back.log 2>&1 < /dev/null & echo $! > /tmp/pk10-back.pid)
cd frontend; export VITE_BACKEND_TARGET=http://127.0.0.1:8771; (setsid nohup npx vite --host 127.0.0.1 --port 8772 --strictPort > /tmp/pk10-vite.log 2>&1 < /dev/null & echo $! > /tmp/pk10-vite.pid)
sleep 7; tail -3 /tmp/pk10-*.log
