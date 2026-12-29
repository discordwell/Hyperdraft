#!/bin/bash
# run.sh LEVEL SECONDS NAME SEED [old]
cd ~/wt/yugioh-even
C=""; [ "$5" = old ] && C="+1 Metamorphosis, +1 Chaos Sorcerer, +1 Sakuretsu Armor, -1 Exiled Force, -1 Mystic Tomato, -1 Monster Reborn"
HEAVY_LONG=1 ~/coordinator/bin/away "mkdir -p shots/recount; python scripts/table/duel_seen.py $1 goat --seconds $2 --seed $4 --change '$C' --out shots/recount/$3.jsonl"
