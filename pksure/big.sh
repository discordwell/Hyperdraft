#!/bin/bash
# big.sh: the two counts again on the same positions, then new against old
python /tmp/pksure/replay.py /tmp/pksure/out/a.jsonl a hard hard:win=0,safe=0 regular --tries 2 --out /tmp/pksure/out/replay1.jsonl
python /tmp/pksure/duel.py /tmp/pksure/out/nvo1.jsonl hard hard:win=0,safe=0 --seconds 1080
