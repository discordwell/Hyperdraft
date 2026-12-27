#!/bin/bash
# cloud.sh NAME SNAP ARGS..   here: cloud.py with game.py, rows to out/NAME.jsonl
cd ~/lab/clankers-even; . ~/venv/bin/activate; n=$1; export SNAP=$2 PYTHONHASHSEED=0; shift 2; nice -n 8 python cloud.py game.py out/$n.jsonl "$@"
