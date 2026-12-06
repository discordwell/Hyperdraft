import json, sys
from dr import *
STATES = [("client-sorkin-runner", {"example": "client-sorkin-runner", "at": "start"}), ("v2-boss", {"reference": "v2-boss"}), ("client-pier-nine", {"example": "client-pier-nine", "at": "start"}),
          ("cast-names", {"example": "cast-names", "at": "start"}), ("on-fill-and-swap", {"example": "on-fill-and-swap", "at": "start"}), ("client-two-way", {"example": "client-two-way", "at": "start"}),
          ("v2-cellar", {"reference": "v2-cellar"}), ("v2-elite", {"reference": "v2-elite"})]
out = {}
for (w, h) in [(1440, 900), (1024, 768)]:
    cmd("open", w=w, h=h)
    for name, spec in STATES:
        ev("(async()=>{window.__yard.setSpeed('instant'); await window.__yard.load(%s); await window.__yard.settle(); return 1})()" % json.dumps(spec))
        ev("(async()=>{await document.fonts.ready; for(let i=0;i<100;i++){ if([...document.images].every(i=>i.complete)) break; await new Promise(r=>setTimeout(r,50))} return 1})()")
        cmd("wait", ms=700)
        still(f"meas-{name}-{w}x{h}")
        inject()
        out[f"{name}@{w}"] = {"shot": f"shots/meas-{name}-{w}x{h}.png", "rects": ev("window.__look.rects()"), "plate": ev("window.__yardStage && window.__yardStage.probe().plate")}
json.dump(out, open("meas.json", "w"), indent=1)
print("ok", list(out.keys()))
