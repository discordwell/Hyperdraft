"""Laid Magic matches written where the server on `port` finds them: name -> id."""
import sys, dataclasses
from pathlib import Path
sys.path.insert(0, ".")
from tests.table.mtg_table import *
from src.table import store
out = Path(f"/tmp/hd-table-{sys.argv[1]}")
L = lambda n, c: [c] * n
lib = {"library": ["Craterhoof Behemoth", "Badgermole Cub", "Ouroboroid"] * 5}
def keep(m, ident, *steps):
    for s in steps: do(m, s)
    m.id, m.setup = ident * 16, dataclasses.replace(m.setup, decks=('simic_ouroboroid_netdeck', 'mono_red_netdeck'))
    store.save(m, out); print(ident, m.id, m.board()["ask"]["prompt"], [a.label for a in m.legal() if not a.label.startswith(("Stop", "Do not stop", "Tap "))][:14])
foe = {"board": L(4, "Mountain") + ["Hired Claw"], "hand": ["Shock"] * 3}
keep(table({"board": L(3, "Island") + ["Gran-Gran"], "hand": ["Gran-Gran", "Negate"]}, foe), "a", "Cast Gran-Gran")
rh = {"board": L(4, "Forest") + ["Llanowar Elves", ("Ouroboroid", {"counters": {"+1/+1": 3}}), ("Badgermole Cub", {"sick": True})], "graveyard": ["Nature's Rhythm"], "hand": ["Llanowar Elves"], **lib}
keep(table(rh, foe), "b")
keep(table(rh, foe), "c", "Cast Nature's Rhythm (harmonize, tapping a creature) with X = 1")
keep(table({"board": L(5, "Swamp"), "hand": ["Unholy Annex", "Shoot the Sheriff"]}, foe), "d")
