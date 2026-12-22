#!/bin/bash
cd /tmp/look2/run
for a in "clankers $2 21" "clankers $2 22 edge" "clankers $2 23" "clankers $2 24 edge" "clankers $2 25" "scp $2 21" "depths $2 21" "depths $2 22 edge"; do set -- "$1" "$2" $a; ~/venv/bin/python twins.py $1 $3 $4 $5 $6 2>&1 | tail -12 & done; wait
