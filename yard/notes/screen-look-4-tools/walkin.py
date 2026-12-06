# Look 4: who comes in from a way, filmed. A case from its first turn (or a save), played by the bot to the end of the
# turn before a told wave comes in, then that END TURN pressed at Normal speed and a still every `every` ms, with the
# stage's probe of each figure (who, x, y, value, rim, clip) at each still.
# Usage: python3 walkin.py <case|save:path> <w> <h> <tag> <turns to play first> [every] [count]
import json, sys
from dr3 import *

case, w, h, tag, before = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], int(sys.argv[5])
every = int(sys.argv[6]) if len(sys.argv) > 6 else 250
count = int(sys.argv[7]) if len(sys.argv) > 7 else 14
cmd("open", w=w, h=h)
cmd("click", x=5, y=5)
if case.startswith("save:"):
    env = open(case[5:]).read()
    ev(f"localStorage.setItem('yard.noir.save', {json.dumps(env)})"); ev("location.reload()"); cmd("wait", ms=1500)
    ev("(async()=>{for(let i=0;i<200&&!window.__yard;i++) await new Promise(r=>setTimeout(r,50)); await window.__yard.ready(); return 1})()")
    cmd("click", x=5, y=5); ev("window.__yard.setSpeed('fast')")
    c = center("[data-control=continue]"); cmd("click", x=c[0], y=c[1]); cmd("wait", ms=1900); idle()
    brain("fromState", state=json.loads(env)["state"], label=tag)
else:
    ev(f"(async()=>{{window.__yard.setSpeed('fast'); await window.__yard.load({{firstTurn:{json.dumps(case)}}}); await window.__yard.settle(); return 1}})()")
    cmd("wait", ms=1500)
    brain("firstTurn", case=case)
probe = "window.__yardStage.probe().figures.map(f=>({who:f.who,id:f.id,x:Math.round(f.x),y:Math.round(f.y),value:f.value,rim:f.rim,clip:!!f.clip}))"
turn = 1
out = open(f"{HERE}/out/{tag}.jsonl", "w")
for n in range(300):
    idle()
    o = obs()
    if o["screen"]["view"] != "encounter": break
    d = brain("next", policy="crack")
    if d["action"]["t"] == "endTurn":
        if turn == before:
            ev("window.__yard.setSpeed('normal')")
            still(f"{tag}-0-before")
            out.write(json.dumps({"at": "before", "probe": ev(probe)}) + "\n")
            ev(f"window.__yard.act({json.dumps(d['key'])})")
            for k in range(count):
                cmd("wait", ms=every)
                cmd("shot", name=f"{tag}-{k + 1:02d}")
                out.write(json.dumps({"at": (k + 1) * every, "probe": ev(probe)}) + "\n")
            break
        turn += 1
    ev(f"window.__yard.act({json.dumps(d['key'])})")
    idle()
    brain("apply", key=d["key"])
print("done", tag)
