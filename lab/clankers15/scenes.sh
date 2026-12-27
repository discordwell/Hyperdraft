#!/bin/bash
# scenes.sh <port>: the scene server of this worktree (its built client), here or there
cd "${TREE:-~/wt/clankers}"; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-$1 PYTHONPATH=~/lab/clankers15:$PWD
exec uvicorn scene_app:socket_app --host 127.0.0.1 --port "$1" --log-level warning
