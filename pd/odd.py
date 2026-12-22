"""odd.py TREE FILES: prints positions where a named question was answered on the wrong side"""
import json, os, sys
tree = sys.argv[1]; sys.path.insert(0, tree); os.chdir(tree)
from src.engine import draft_core as D
from src.ai.draft.port import read
want = {"Briarhorn":1,"Briarpack Alpha":1,"Burning Sun's Avatar":0,"Rishkar, Peema Renegade":1}
n=0
for path in sys.argv[2:]:
    for line in open(path):
        r=json.loads(line); g=D.new_game([tuple(x) for x in r["lists"]], r["seed"])
        for k,m in enumerate(r["moves"]):
            m=read(json.dumps(m)); a=g.ask
            if a.kind in("target","choice") and a.source in g.obj and g.obj[a.source].card.name in want and m[1] in g.obj:
                t=g.obj[m[1]]; nm=g.obj[a.source].card.name
                if (t.ctl!=a.seat)==bool(want[nm]):
                    vw=D.view(g); print(f"{os.path.basename(path)}:{r['draft']}/{r['k']} mv{k} T{g.turn} act{g.active} seat{a.seat} {g.step} {nm} -> {t.card.name} | hero", [(g.obj[i].card.name,vw[i].p,vw[i].t,g.obj[i].tapped) for i in vw if g.obj[i].ctl==a.seat], "foe", [(g.obj[i].card.name,vw[i].p,vw[i].t) for i in vw if g.obj[i].ctl!=a.seat], g.life, "stack",[i.card.name for i in g.stack],"att",[g.obj[i].card.name for i in g.att], "opts", [o if o is None or o not in g.obj else g.obj[o].card.name for o in a.options]); n+=1
            D.apply(g,m)
