#!/bin/bash
O=/tmp/pksure/out
python /tmp/pksure/replay.py $O/a.jsonl a hard --tries 2 --out $O/replay2.jsonl
python /tmp/pksure/duel.py $O/t3.jsonl hard hard:win=0,safe=0,deals=40 --self --seconds 170
python /tmp/pksure/duel.py $O/reg_new.jsonl regular hard --seconds 200
python /tmp/pksure/duel.py $O/reg_old.jsonl regular:win=0 hard --seconds 200
