#!/bin/bash
# serve.sh <port>  this worktree's server, with the scenes of /tmp/kin3/web/scenes.py (on the far machine)
cd ~/wt/kin; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-kin3-$1 PYTHONPATH=/tmp/kin3/web:$PWD
exec python /tmp/kin3/web/app.py $1
