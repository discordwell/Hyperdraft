"""of the Wolfpack's wins: in how many would the last turn not have killed if Wolf Admiral had no Pack / power 2 / cost 1 more / Fenris no Pack"""
import sys, json, collections; sys.path.insert(0, "~/wt/depths-balance")
from src.engine import depths_core as C
from src.engine.depths_core import Move
from src.cards.depths.fleets import FLEETS
tot = collections.defaultdict(collections.Counter)
for r in (json.loads(l) for f in sys.argv[1:] for l in open(f)):
    if r["winner"] is None or r["decks"][r["winner"]] != "wolfpack": continue
    s = C.new_sea((FLEETS[r["decks"][0]], FLEETS[r["decks"][1]]), r["seed"]); w = r["winner"]; t = 0; foe = r["decks"][1 - w]; last = r["turn"]
    for k, a, b, d, e in r["log"]:
        m = Move(k, a, tuple(b), d, e)
        if s.turn != t: t = s.turn; adm = ship = 0; launched = 0; fuel = 99; n = 0
        if s.active == w:
            if k == "fire":
                boat = s.boats[a]; shots = s.sides[w].shots; at_flag = b[0] == f"f{1-w}"
                aimed = (boat.card.name, shots, at_flag)
                n += 1
            if k in ("launch", "play") and next(h.card.name for h in s.sides[w].hand if h.id == a) == "Wolf Admiral": launched += 1
        f = s.flagship(1 - w); was = f.damage; C.do(s, m); now = s.flagship(1 - w).damage if s.winner is None or True else 0
        if s.active == w and now > was and k in ("fire", "let", "guard", "look") and aimed[2]:
            if aimed[0] == "Wolf Admiral": adm += min(now - was, aimed[1])
            if aimed[0] == "Flagship Fenris": ship += min(now - was, aimed[1])
    left = -s.flagship(1 - w).left; c = tot[foe]; c["wins"] += 1
    c["Admiral in it"] += launched > 0
    c["no Pack on it"] += adm > left; c["its power 2"] += adm > 0 and left < 1; c["it costs 5"] += launched > 0 and s.sides[w].torpedoes < launched; c["Fenris no Pack"] += ship > left
for k, v in tot.items(): print(k, dict(v))
