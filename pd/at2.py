import json, os, sys, random
tree, path, who, mv = sys.argv[1:5]; sys.path.insert(0, tree); os.chdir(tree)
from src.engine import draft_core as D
from src.ai.draft.port import read
from src.ai.draft.player import Player
for line in open(path):
    r=json.loads(line)
    if f"{r['draft']}/{r['k']}"!=who: continue
    g=D.new_game([tuple(x) for x in r["lists"]], r["seed"])
    for m in r["moves"][:int(mv)]: D.apply(g, read(json.dumps(m)))
    a=g.ask; m=Player(a.seat,"hard",random.Random(1)).move(g); print(a.prompt, "->", m[1] and (g.obj[m[1]].card.name, "own" if g.obj[m[1]].ctl==a.seat else "theirs"))
