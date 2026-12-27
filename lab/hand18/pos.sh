#!/bin/bash
cd ~/wt/check-chair; . ~/venv/bin/activate
export HYPERDRAFT_PICTURES=${HYPERDRAFT_PICTURES:-$HOME/pictures} HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-8455p
exec python ~/lab/pk17/pg/srv/posserve.py 8455
