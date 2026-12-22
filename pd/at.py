"""at.py TREE FILE DRAFT/K MOVE: how the bot ranks the answers there"""
import json, os, sys, random
tree, path, who, mv = sys.argv[1:5]; sys.path.insert(0, tree); os.chdir(tree)
from src.engine import draft_core as D
from src.ai.draft.port import read
from src.ai.draft.bot import Mind, LEVELS
for line in open(path):
    r=json.loads(line)
    if f"{r['draft']}/{r['k']}"!=who: continue
    g=D.new_game([tuple(x) for x in r["lists"]], r["seed"])
    for m in r["moves"][:int(mv)]: D.apply(g, read(json.dumps(m)))
    a=g.ask; print(a.prompt, a.kind)
    mind=Mind(g,a.seat,LEVELS["hard"],random.Random(1))
    for v,m in mind.ranked([("pick",o) for o in a.options]): print(v, m[1] and g.obj[m[1]].card.name if not D.is_player(m[1] or "") else m[1])
