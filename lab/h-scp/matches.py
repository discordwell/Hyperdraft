"""matches.py   every match the three players have played: decks, level, side, how far, the end."""
import json, sys
from pathlib import Path
sys.path.insert(0, "~/wt/h-scp")
from src.table import store
from src.table.match import Match
seen = {}
for who in ("desk", "wiki", "phone"):
    for l in (Path.home() / f"hands/scp-{who}.lead/log.jsonl").read_text().splitlines():
        r = json.loads(l)
        if r.get("match"): seen.setdefault((who, r["match"]), [r["n"], r["n"]])[1] = r["n"]
for (who, m), (a, b) in seen.items():
    f = Path.home() / f"hands/matches/{m}.json"
    if not f.exists(): print(who, m, "no record"); continue
    try:
        setup, rec = store.setup_of(m, f.parent), json.loads(f.read_text())
        x = Match.replay(m, setup, rec["log"]); s = x.now.game.site
        print(who, m, f"pictures {a}-{b}", setup.decks, setup.level, "you", x.you, "round", (s.turn + 1) // 2, "score", s.score, "hand", len(s.hand[1]), "over", s.over, "won", [s.cards[c].name for z in s.won for c in z])
    except Exception as e: print(who, m, type(e).__name__, str(e)[:120])
