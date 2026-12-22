#!/bin/bash
# live.sh TREE PORT   the server of a compiled copy
cd "$1" || exit 1
. ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-$2
exec uvicorn src.server.main:socket_app --host 127.0.0.1 --port "$2" --log-level warning
