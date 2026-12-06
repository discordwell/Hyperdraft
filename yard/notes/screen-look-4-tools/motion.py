# Do the bystanders move slightly? Each case's first turn at normal speed: the stage probe sampled over 1.6 s, and
# for every figure the range of its drawn y, rotation, value, alpha and box height.
import json, sys
from dr3 import *
cases = sys.argv[1:] or ["somebodys_been_in_her_room", "wine_cellar", "night_court", "the_jungle_under_the_viaduct", "coffee_in_the_jungle_act1", "sorkin_writes_everything_down", "the_paddy_wagon_act1", "big_sals_back_office", "twelve_dollars_and_a_watch", "shell_game_act1"]
cmd("open", w=1440, h=900); cmd("click", x=5, y=5)
for c in cases:
    ev(f"(async()=>{{window.__yard.setSpeed('normal'); await window.__yard.load({{firstTurn:{json.dumps(c)}}}); await window.__yard.settle(); return 1}})()")
    cmd("wait", ms=2500)
    samples = []
    for i in range(12):
        samples.append(ev("window.__yardStage.probe().figures.map(f=>({who:f.who,kind:f.kind,y:f.y,r:f.rotation,v:f.value,a:f.alpha,h:f.box?f.box.h:null,top:f.top}))"))
        cmd("wait", ms=130)
    out = {}
    for s in samples:
        for f in s:
            k = f"{f['who']}({f['kind']})"
            d = out.setdefault(k, {"y": [], "r": [], "v": [], "h": [], "top": []})
            for key in ("y", "r", "v", "h", "top"):
                if f[key] is not None: d[key].append(f[key])
    print(c)
    for k, d in out.items():
        rng = {key: round(max(v) - min(v), 3) for key, v in d.items() if v}
        print(f"   {k}: {rng}")
