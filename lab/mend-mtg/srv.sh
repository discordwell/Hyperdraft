#!/bin/bash
# srv.sh port : the laid server from the worktree it is run in
cd ~/wt/mtg; export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-$1
export PYTHONPATH=~/lab/mend-mtg:.; exec python -m uvicorn laid:socket_app --host 127.0.0.1 --port $1 --log-level warning
