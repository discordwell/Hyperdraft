#!/bin/bash
# backend with positions 8781, dev page 8782
cd ~/wt/pokemon; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-8781
(setsid nohup python ~/lab/pk12/srv/posserve.py 8781 > /tmp/pk12-back.log 2>&1 < /dev/null & echo $! > /tmp/pk12-back.pid)
cd frontend; export VITE_BACKEND_TARGET=http://127.0.0.1:8781; (setsid nohup npx vite --host 127.0.0.1 --port 8782 --strictPort > /tmp/pk12-vite.log 2>&1 < /dev/null & echo $! > /tmp/pk12-vite.pid)
sleep 7; tail -3 /tmp/pk12-*.log
