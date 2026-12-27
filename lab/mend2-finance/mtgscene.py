import json, os, sys
sys.path.insert(0, os.getcwd())
from dataclasses import asdict
from tests.table.mtg_table import *
out = []
def shot(m, name):
    for k in range(1, len(m.steps)):
        b, s = m.steps[k-1].board, m.steps[k]
        for i, c in b["cards"].items():
            if c.get("name") == name and i in b["foe"]["creatures"] + b["you"]["creatures"] and i not in s.board["foe"]["creatures"] + s.board["you"]["creatures"]:
                out.append({"seed": 0, "seat": "you", "id": i, "name": name, "from": "x.creatures", "to": None, "true": None, "before": b, "step": asdict(s)})
                print(name, s.kind, s.label, s.beats, "foe hand:", s.board["foe"]["hand"], "you hand", s.board["you"]["hand"])
m = table({"board": ["Island"]*3, "hand": ["Boomerang Basics"]}, {"board": ["Llanowar Elves", "Forest"]})
do(m, "Cast Boomerang Basics on their Llanowar")
shot(m, "Llanowar Elves")
m = table({"board": ["Island"]*6, "hand": ["Marang River Regent"]}, {"board": ["Llanowar Elves", "Badgermole Cub", "Forest"]})
do(m, "Cast Marang River Regent")
for _ in range(5):
    ls = labels(m); print(ls[:8])
    w = next((l for l in ls if "Llanowar" in l or "Cub" in l), None)
    if not w: break
    do(m, w)
shot(m, "Llanowar Elves"); shot(m, "Badgermole Cub")
json.dump(out, open(os.path.expanduser("~/lab/mend2-finance/out/mtg.json"), "w"), default=str)
