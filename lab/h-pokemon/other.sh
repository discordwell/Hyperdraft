#!/bin/bash
# other.sh GAME PLAYER PICTURE X,Y: a hold that a player of another game made, on my server: held, whether the panel will be laid out anew, and after the finger has gone.
export MATCHES=/tmp/hd-table-8420
. ~/venv/bin/activate
m=$(python3 -c "
import json, sys
rows = [json.loads(l) for l in open('~/hands/$2.lead/log.jsonl')]
print(next(r['match'] for r in reversed(rows) if r['n'] <= $3 and 'log' in r))")
for f in ~/hands/matches/"$m"*; do cp "$f" "$MATCHES/"; done
cd ~/wt/hands
id=$(python scripts/table/hands/stand.py "$1" "$2" "$3" | cut -d' ' -f1)
P=~/lab/h-pokemon/hands/pk-phone/page
echo "$1 $id"
bash "$P" "go /play/$id" "hold $4" | tail -1
bash "$P" "eval document.querySelector('.t-read')?.outerHTML.slice(0, 200)" | tail -1
