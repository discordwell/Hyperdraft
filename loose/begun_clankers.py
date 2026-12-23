"""A match begun under the old numbers, taken up under the new: is there a Foundryman or a Baffle in it, does it go on to its end?"""
import json, random, sys, tempfile
from pathlib import Path
from src.engine import clankers_core as C
from src.table import store
from src.table.match import UPDATED
from tests.table.test_match import begin, walk
from dataclasses import replace
NEW = {n: C.card(n) for n in ("Foundryman", "Containment Baffle")}
OLD = {"Foundryman": replace(NEW["Foundryman"], cost=4, body=8), "Containment Baffle": replace(NEW["Containment Baffle"], cost=3)}
went = ended = said = seen = stood = zero = 0
for seed in range(1, 121):
    C._CARDS.update(OLD); rng = random.Random(seed); m = begin("clankers", seed); m.id = f"{seed:016x}"
    walk(m, rng, rng.randrange(10, 45))
    if m.ended is not None: continue
    with tempfile.TemporaryDirectory() as t:
        t = Path(t); store.save(m, t); C._CARDS.update(NEW)
        k, _ = store.load(m.id, t); g = k.game.state if hasattr(k.game, "state") else None
        from tests.table.test_match import _Random
        k.bots = {p: _Random(seed) for p in k.bots}
        text = json.dumps(k.board()); seen += any(n in text for n in NEW); said += any(x.label == UPDATED for x in k.steps)
        if g is not None:
            f = [r for _, r in C.robots(g) if r.card.name == "Foundryman"]; stood += bool(f); zero += any(C.body(r) < 1 for r in f); assert all(r.card is NEW["Foundryman"] for r in f)
        walk(k, rng, 900); went += 1; ended += k.ended is not None
print(f"{went} begun matches taken up, {seen} show one of the two cards, {stood} have a Foundryman standing ({zero} with no body left), {said} say the game was updated, {ended} came to their end")
