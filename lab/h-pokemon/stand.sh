#!/bin/bash
# stand.sh PLAYER PICTURE: a player's match as it was at that picture, on my own server (8420). Prints the id.
set -eu
export MATCHES=/tmp/hd-table-8420
. ~/venv/bin/activate
m=$(python3 - "$1" "$2" <<'P'
import json, sys
rows = [json.loads(l) for l in open(f"~/hands/{sys.argv[1]}.lead/log.jsonl")]
print(next(r["match"] for r in reversed(rows) if r["n"] <= int(sys.argv[2]) and "log" in r))
P
)
for f in ~/hands/matches/"$m"*; do cp "$f" "$MATCHES/"; done
cd ~/wt/h-pokemon
python scripts/table/hands/stand.py pokemon "$1" "$2"
