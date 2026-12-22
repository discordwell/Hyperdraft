#!/bin/bash
# serve.sh: the scenes on 8222, from the depths worktree
cd ~/wt/depths; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures-dmend HYPERDRAFT_TABLE_DIR=/tmp/hd-table-8222 PYTHONPATH=/tmp/dmend
exec uvicorn scene_app:socket_app --host 127.0.0.1 --port 8222 --log-level warning
