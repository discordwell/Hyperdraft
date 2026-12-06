# Look 3: the drawers a player opens mid-case (LOG, CASEBOOK, DECK, the menu), read for turn numbers, old rules and
# debug looks. A grown Big Sal (save) played three turns by the hook, then each drawer opened by a click on its button.
import json
from dr3 import *

env = open(f"{HERE}/out/saves/big_sals_back_office.json").read()
cmd("open", w=1440, h=900)
ev(f"localStorage.setItem('yard.noir.save', {json.dumps(env)})"); ev("location.reload()"); cmd("wait", ms=1500)
ev("(async()=>{for(let i=0;i<200&&!window.__yard;i++) await new Promise(r=>setTimeout(r,50)); await window.__yard.ready(); return 1})()")
cmd("click", x=5, y=5); ev("window.__yard.setSpeed('instant')")
c = center("[data-control=continue]"); cmd("click", x=c[0], y=c[1]); cmd("wait", ms=1500); idle()
brain("fromState", state=json.loads(env)["state"], label="drawers")
for i in range(40):
    o = brain("obs")
    if o["screen"]["view"] != "encounter" or o["screen"]["turn"] >= 4: break
    d = brain("next", policy="crack"); ev(f"window.__yard.act({json.dumps(d['key'])})"); idle(); brain("sync", obs=obs(), hint=[d["key"]])
inject()
for label, rx in [("log", "LOG"), ("casebook", "CASEBOOK"), ("deck", "DECK"), ("menu", "≡")]:
    b = ev("""(rx=>{const b=[...document.querySelectorAll('[data-region=run-bar] button, button')].filter(b=>b.checkVisibility()&&b.innerText.trim().toUpperCase().startsWith(rx))[0];if(!b)return null;const r=b.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]})(%s)""" % json.dumps(rx))
    if not b: print(label, "no button"); continue
    cmd("click", x=b[0], y=b[1]); cmd("wait", ms=600)
    still(f"drawer-{label}-1440")
    w = ev("window.__w3.count()")
    txt = ev("document.body.innerText")
    import re
    hits = sorted(set(m.group(0) for m in re.finditer(r"(?i)\b(turn\s*\d+|heat|stall\w*|the bill|reeling|blurred|debug|undefined|NaN)\b", txt)))
    print(label, "words", w["atRest"], "raw", w["raw"], "flags", w["flags"][:4], "text hits", hits)
    cmd("key", key="Escape"); cmd("wait", ms=400)
