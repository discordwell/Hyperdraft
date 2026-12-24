#!/bin/bash
# there.sh <port>: on the rented machine: every walk of list.txt
cd ~/lab/lessons14; for i in $(seq 60); do curl -sfm3 -o /dev/null http://127.0.0.1:$1/api/table/games && break; sleep 1; done
while read -r g s; do echo "== $g $s"; timeout 700 node walk.mjs $g $s $1 2>&1 < /dev/null | cut -c1-260; ~/venv/bin/python sheet.py $g-$s > /dev/null; done < ${2:-list.txt}
