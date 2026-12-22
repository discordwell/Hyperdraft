#!/bin/bash
# jd.sh IN NAME: both counts
python /tmp/pksure/judge.py $1 /tmp/pksure/out/$2.win.jsonl --nodes 20000 --policy 5000 --seconds 500
python /tmp/pksure/death.py $1 /tmp/pksure/out/$2.death.jsonl --saves 400 --seconds 500
