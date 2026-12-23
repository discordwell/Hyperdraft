#!/bin/bash
# serve.sh <port>  this worktree's server, with the scenes beside this file (on the far machine)
cd ~/wt/mend2-kindling; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-kin4-$1 PYTHONPATH=/tmp/kin4/web:$PWD
exec python /tmp/kin4/web/app.py $1
