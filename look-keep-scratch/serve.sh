#!/bin/bash
# usage: serve.sh <tree> <datadir>
cd "$1"
export HYPERDRAFT_TABLE_DIR="$2" REPAIR_ENABLED=false HYPERDRAFT_PICTURES_AHEAD=0 HYPERDRAFT_SPECTATOR_ENABLED=false PYTHONDONTWRITEBYTECODE=1
exec /tmp/look-keep-scratch/venv/bin/python -m uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8178 > /tmp/look-keep-scratch/server.log 2>&1
