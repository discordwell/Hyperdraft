#!/bin/bash
cd ~/wt/mend2-kindling; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-kin6-$1 PYTHONPATH=/tmp/kin6/web:$PWD
exec python /tmp/kin6/web/app.py $1
