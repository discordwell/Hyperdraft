#!/bin/bash
# the api on 8797 and the page (vite, dev) on 8798, both of ~/wt/cats, left running on machine 1
cd ~/wt/cats; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-8797
python -m uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8797 --log-level warning > ~/lab/cats19/api.log 2>&1 &
cd frontend; VITE_BACKEND_TARGET=http://127.0.0.1:8797 exec npx vite --port 8798 --strictPort --host 127.0.0.1 > ~/lab/cats19/vite.log 2>&1
