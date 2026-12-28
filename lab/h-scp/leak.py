"""leak.py MATCH_ID   what the preview of every break-in says is sure of points, money, thrown-away cards and hand, against many deals."""
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, "~/wt/h-scp")
from src.table import store

MINE = Path("/tmp/hd-table-8414")
match = store.load(sys.argv[1], MINE)[0]
here = match.board(match.now.game, match.you)
was = {"you": {k: v for k, v in here["you"].items() if k in ("score", "money", "graveyard", "hand_size")},
       "foe": {k: v for k, v in here["foe"].items() if k in ("score", "money", "graveyard", "hand_size")}}
print("now", was)
print("keys", sorted(here["foe"]))
for a in match.legal():
    if a.disabled_reason or not a.chance:
        continue
    p = match.preview(a.id)
    if not p["ok"]:
        print(a.id, p)
        continue
    b = p["board"]
    said = {side: {k: b[side].get(k) for k in was[side]} for side in was} if isinstance(b["you"], dict) and isinstance(b["foe"], dict) else b
    print(a.id, "|", a.label, "| sure", p["sure"], said)
