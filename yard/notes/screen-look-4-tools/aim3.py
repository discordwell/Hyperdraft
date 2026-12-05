# Look 3: the aim tag against what the killing blow really does. For a finished play (its jsonl's keys), replay its
# actions through the hook; before every play that leaves no enemy standing (stepped in the Node copy), drag that card
# by mouse onto its target and hold it there, read the tag at the end of the target's bar (data-clear-tag and its
# text), release it back over the hand (no play), and compare with the Node step: who came in, or whether it closed.
# Usage: python3 aim3.py <tag> <case|save:path> <w> <h>
import json, sys
from dr3 import *

tag, case, w, h = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
rows = [json.loads(l) for l in open(f"{HERE}/out/{tag}.jsonl")]
keys = [r for r in rows if "keys" in r][0]["keys"]
cmd("open", w=w, h=h); cmd("click", x=5, y=5)
if case.startswith("save:"):
    env = open(case[5:]).read()
    ev(f"localStorage.setItem('yard.noir.save', {json.dumps(env)})"); ev("location.reload()"); cmd("wait", ms=1500)
    ev("(async()=>{for(let i=0;i<200&&!window.__yard;i++) await new Promise(r=>setTimeout(r,50)); await window.__yard.ready(); return 1})()")
    cmd("click", x=5, y=5); ev("window.__yard.setSpeed('instant')")
    c = center("[data-control=continue]"); cmd("click", x=c[0], y=c[1]); cmd("wait", ms=1500); idle()
    brain("fromState", state=json.loads(env)["state"], label=tag)
else:
    ev(f"(async()=>{{window.__yard.setSpeed('instant'); await window.__yard.load({{firstTurn:{json.dumps(case)}}}); await window.__yard.settle(); return 1}})()")
    brain("firstTurn", case=case)
checked = 0
for k in keys:
    o = brain("obs")
    if o["screen"]["view"] != "encounter": break
    if k.startswith("play:") and k.count(":") == 2:
        uid, tgt = int(k.split(":")[1]), int(k.split(":")[2][1:])
        before = {e["uid"] for e in o["screen"]["enemies"]}
        pk = brain("peek", key=k)
        closed = pk["view"] != "encounter"
        lethal_last = closed or not (before & {e["uid"] for e in pk["enemies"]})
        came = [e["name"] for e in pk["enemies"] if e["uid"] not in before]
        if lethal_last and tgt in before:
            idle(); cmd("wait", ms=300)
            p = card_point(uid); t = enemy_point(tgt)
            if p and t:
                cmd("move", x=p[0], y=p[1]); cmd("down", x=p[0], y=p[1]); cmd("wait", ms=120)
                for i in range(1, 9):
                    cmd("move", x=int(p[0] + (t[0] - p[0]) * i / 8), y=int(p[1] + (t[1] - p[1]) * i / 8))
                cmd("wait", ms=400)
                tagv = ev("""(()=>{const e=[...document.querySelectorAll('[data-clear-tag]')].filter(x=>x.checkVisibility())[0];if(!e)return null;return {then:e.dataset.clearTag,text:e.innerText.replace(/\\s+/g,' '),faces:e.querySelectorAll('img,[data-face]').length,tip:e.closest('[data-tip]')?.dataset.tip??e.getAttribute('aria-label')}})()""")
                checked += 1
                cmd("shot", name=f"{tag}-aim-{checked:02d}")
                cmd("up", x=p[0], y=p[1]); cmd("wait", ms=400); idle()
                want = "passed/closed" if closed else (f"{len(came)} come in: {came}" if came else "nothing")
                print(f"  {k}: tag {tagv} | real: {want}", flush=True)
                if obs() != brain("obs"):
                    r = brain("sync", obs=obs())
                    print("   (the release changed the page:", r, ")", flush=True)
    ev(f"window.__yard.act({json.dumps(k)})"); idle()
    r = brain("sync", obs=obs(), hint=[k])
    if r.get("mismatch"): print("MISMATCH", k); break
print(f"  {tag}: {checked} lethal blows on the last one standing held and read", flush=True)
