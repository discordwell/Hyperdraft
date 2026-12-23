#!/bin/bash
# serve.sh PORT: the scenes, from the mend2-depths worktree
cd ~/wt/mend2-depths; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-dep8 PYTHONPATH=~/lab/dep8
exec uvicorn scene_app:socket_app --host 127.0.0.1 --port "$1" --log-level warning
