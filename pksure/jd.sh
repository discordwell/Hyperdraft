#!/bin/bash
# jd.sh IN NAME SECONDS: both counts
python /tmp/pksure/judge.py $1 /tmp/pksure/out/$2.win.jsonl --nodes 8000 --policy 3000 --seconds $3
python /tmp/pksure/death.py $1 /tmp/pksure/out/$2.death.jsonl --saves 400 --seconds $3
