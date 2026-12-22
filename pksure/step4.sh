#!/bin/bash
O=/tmp/pksure/out; uptime
python /tmp/pksure/judge.py $O/a.jsonl $O/b.win.jsonl --nodes 20000 --policy 5000 --seconds 400
python /tmp/pksure/death.py $O/a.jsonl $O/b.death.jsonl --saves 400 --seconds 400
python /tmp/pksure/replay.py $O/a.jsonl b hard hard:win=0,safe=0,deals=40 --tries 2 --out $O/replay4.jsonl
uptime
