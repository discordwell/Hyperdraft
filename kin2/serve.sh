#!/bin/bash
# serve.sh <port>  this worktree's server, with the scenes of /tmp/kin2/scenes.py (on the far machine)
cd ~/wt/kin; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-kin2-$1 PYTHONPATH=/tmp/kin2:$PWD
exec python /tmp/kin2/app.py $1
