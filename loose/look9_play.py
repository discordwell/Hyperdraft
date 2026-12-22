"""play on tree argv1 and write matches: replay material. argv: tree out n seed"""
import sys, json, random; sys.path.insert(0, sys.argv[1])
from dataclasses import asdict
from pathlib import Path
from src.table.game import Setup, table_game
from src.table.match import Match
from src.table import store
from src.table.guest import Guest
R = table_game("mtg"); rng = random.Random(int(sys.argv[4])); ids = [d.id for d in R.decks()]
special = ["sc64_2026_02_02_7th_ub_netdeck", "azorius_simulacrum_netdeck", "jeskai_control_netdeck"]
out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
for i in range(int(sys.argv[3])):
    a, b = (rng.choice(special), rng.choice(ids)) if i % 2 else (rng.choice(ids), rng.choice(ids))
    me = rng.randint(0, 1); mid = f"{int(sys.argv[4]):08x}{i:08x}"
    m = Match(mid, Setup("mtg", (a, b), 1 - me, "regular", rng.getrandbits(20), guest=me)); stop = rng.randint(20, 160)
    while m.ended is None and len(m.log) < stop:
        ok = [x for x in m.legal(m.mover) if not x.disabled_reason and x.kind not in R.asides] or [x for x in m.legal(m.mover) if not x.disabled_reason]
        good = [x for x in ok if x.kind == "land"] or [x for x in ok if x.kind == "cast"] if rng.random() < .75 else []
        m.act(rng.choice(good or ok).id, m.mover)
    store.save(m, out)
print("played", len(list(out.glob("*.json"))))
