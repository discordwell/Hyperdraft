#!/bin/bash
# up.sh PORT : builds the client of ~/wt/mend2-draft on machine 3 and serves scenes.py there
cd ~/wt/mend2-draft; F=$LEAD/bin/far
$F -w 3 bash -c "cd frontend && npx vite build 2>&1 | tail -1; pkill -f '[s]cenes.py $1'; true"
PYTHONPATH= $F -w 3 -k env HYPERDRAFT_TABLE_DIR=/tmp/hd-table-m2d-$1 python ~/lab/mend2-draft/scenes.py $1 | tail -2
