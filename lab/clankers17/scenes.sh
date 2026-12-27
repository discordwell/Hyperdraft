#!/bin/bash
# scenes.sh <port>: the scene server of this worktree
cd "${TREE:-~/wt/clankers}"; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-$1 PYTHONPATH=~/lab/clankers17:$PWD
exec uvicorn scenes17:socket_app --host 127.0.0.1 --port "$1" --log-level warning
