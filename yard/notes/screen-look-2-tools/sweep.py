# The plan against what happens: stage every legal spend in the page, read what it shows, and compare with the real
# end of turn (outcome.ts, the page's own game in Node).
import json, subprocess, os
from dr import *
HERE = os.path.dirname(os.path.abspath(__file__))
LOOK2 = open(os.path.join(HERE, "look2.js")).read()
HIT = {"fist", "knife", "club", "hook", "bite", "bottle", "gun", "flame", "water"}

def inject2():
    return ev(LOOK2)

def parse(k):
    rest = k[len("endTurn:"):]
    of = rest.endswith(":opt")
    if of: rest = rest[:-4]
    return ([int(x) for x in rest.split(",") if x], of)

def page_hits(chips):
    out = []
    for c in chips:
        if c["sym"] in HIT and c["perHit"] is not None and not c["struck"]:
            out += [c["perHit"]] * (c["hits"] or 1)
    return [h for h in out if h > 0]

def page_riders(chips):
    r = {}
    for c in chips:
        for x in c["riders"]:
            import re
            m = re.search(r"\d+", x["text"] or "")
            r[x["status"]] = r.get(x["status"], 0) + (int(m.group()) if m else 0)
    return r

def page_arrive(chips):
    n = 0
    for c in chips:
        if c["sym"] in ("arrive", "again") and not c["struck"]:
            import re
            m = re.search(r"\d+", c["own"] or "")
            n += int(m.group()) if m else 0
    return n

def compare(page, res, staged):
    probs = []
    rows = {r["uid"]: r for r in page["rows"] if r["uid"] is not None}
    if res.get("refused"): return ["refused by the engine"]
    acted = {a["uid"]: a for a in res["actors"] if a["uid"] is not None}
    scene = next((a for a in res["actors"] if a["uid"] is None), None)
    # every row on the page
    for uid, r in rows.items():
        ph = page_hits(r["chips"])
        a = acted.get(uid)
        want = [h for h in (a["hits"] if a else [])]
        if ph != want and not (not staged and not a and all(c["struck"] or c["family"] == "none" for c in r["chips"] if c["sym"] in HIT)):
            probs.append(f"uid {uid}{' (arrival)' if r['arrival'] else ''}: chips hit {ph}, lands {want}")
        pr = page_riders(r["chips"])
        wr = {k: v for k, v in (a["status"] if a else {}).items() if v > 0}
        if pr != wr and (ph or want):
            probs.append(f"uid {uid}: riders {pr}, lands {wr}")
        pa = page_arrive(r["chips"])
        wa = len(a["arrived"]) if a else 0
        if pa != wa:
            probs.append(f"uid {uid}: arrive chip {pa}, arrives {wa}")
    for uid, a in acted.items():
        if uid not in rows and (a["hits"] or a["arrived"] or a["status"]):
            probs.append(f"uid {uid} ({a['name']}) acts {a['hits']} {a['status']} {a['arrived']} but has no row on the page")
    # the Scene
    loose = [c for c in page["loose"] if not c["tell"]]
    sh = page_hits(loose)
    swant = scene["hits"] if scene else []
    if sh != swant:
        probs.append(f"scene: chips hit {sh}, lands {swant}")
    sa = page_arrive(loose)
    swa = len(scene["arrived"]) if scene else 0
    if sa != swa:
        probs.append(f"scene: arrive chips {sa}, arrives {swa}")
    # the heart tag
    h = page["heart"]
    if res["closed"]:
        if h is not None: probs.append(f"case closes first but the tag shows {h['text']}")
        if staged and page["endTurn"] and "CLOSE" not in (page["endTurn"]["text"] or "").upper(): probs.append(f"case closes but END TURN reads {page['endTurn']['text']}")
    else:
        if staged and page["endTurn"] and "CLOSE" in (page["endTurn"]["text"] or "").upper(): probs.append("END TURN reads CLOSE but the case does not close")
        if h is None:
            if res["total"] > 0: probs.append(f"no tag, but {res['total']} hits land ({res['pastBlock']} past Block)")
        else:
            import re
            m = re.search(r"\d+", h["text"] or "")
            n = int(m.group()) if m else 0
            if h["floor"]:
                if res["pastBlock"] < n: probs.append(f"floor tag {h['text']} but only {res['pastBlock']} lands")
            elif n != res["pastBlock"]:
                probs.append(f"tag {h['text']} but {res['pastBlock']} lands past Block (total {res['total']})")
            if res["total"] == 0 and not h["floor"]: probs.append(f"tag {h['text']} but nothing lands")
    if res.get("lostBefore"): probs.append(f"note: {res['lostBefore']} HP lost before the enemy turn")
    return probs

def sweep(game, ref, label, limit=None):
    inject2()
    legal = ev("window.__yard.legal().map(l=>l.key)")
    ends = [k for k in legal if k.startswith("endTurn:")]
    r = subprocess.run(["node", f"{HERE}/outcome.ts", ref, f"{HERE}/keys-{game}.json"], capture_output=True, text=True)
    out = json.loads(r.stdout)
    res = {x["key"]: x for x in out["results"]}
    report = []
    for k in ends[:limit]:
        spend, of = parse(k)
        ev(f"window.__yard.stage({json.dumps(spend)}, {'true' if of else 'false'})")
        ev("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,60))))")
        page = ev("window.__look2.read()")
        probs = compare(page, res[k], len(spend) > 0 or of)
        report.append({"key": k, "probs": probs, "heart": page["heart"]["text"] if page["heart"] else None, "lands": res[k]["pastBlock"], "closed": res[k]["closed"], "end": page["endTurn"]["text"] if page["endTurn"] else None})
    ev("window.__yard.stage([], false)")
    ev("new Promise(r=>requestAnimationFrame(()=>setTimeout(r,60)))")
    with open(f"{HERE}/sweep-{game}.jsonl", "a") as f:
        f.write(json.dumps({"at": label, "n": len(ends), "report": report}) + "\n")
    bad = [x for x in report if [p for p in x["probs"] if not p.startswith("note")]]
    notes = [x for x in report if [p for p in x["probs"] if p.startswith("note")]]
    print(f"sweep {label}: {len(ends)} spends staged, {len(bad)} differ, {len(notes)} noted")
    for x in bad[:12]: print("   ", x["key"], x["heart"], "lands", x["lands"], x["probs"])
    return report

def ttarget(name, uid):
    c = card_at(name)
    if c is None: raise RuntimeError(f"no card {name}")
    to = enemy_at(uid)
    cmd("tdrag", **{"from": c, "to": to, "steps": 10})
    cmd("idle"); cmd("wait", ms=300)

def tend():
    p = ev("""(()=>{const e=document.querySelector('[data-region=end-turn] button, [data-action-key^="endTurn"]');const r=e.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]})()""")
    cmd("tap", x=p[0], y=p[1])

def rd():
    inject2(); p = ev("window.__look2.read()")
    return p["heart"]["text"] if p["heart"] else None, [(r["uid"], [(c["sym"], c["own"], c["struck"]) for c in r["chips"]]) for r in p["rows"]], [(c["sym"], c["own"], c["tell"]) for c in p["loose"]], p["endTurn"]["text"] if p["endTurn"] else None

def center(sel, i=0):
    return ev("""((s,i)=>{const e=[...document.querySelectorAll(s)].filter(x=>x.checkVisibility())[i];if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]})(%s,%d)""" % (json.dumps(sel), i))

def tips():
    return ev("""[...document.querySelectorAll('[role=tooltip]')].filter(e=>e.checkVisibility({opacityProperty:true})).map(e=>e.innerText.replace(/\\s+/g,' '))""")

def hand_index(name):
    """1-based keyboard number of the visible hand card with this name, staged outlines keeping their places."""
    return ev("""(n=>{const els=[...document.querySelectorAll('[data-hand-uid],[data-staged-outline],[data-outline]')];const cards=[...document.querySelectorAll('[data-hand-uid]')];const obs=window.__yard.observation().screen.hand;const i=obs.findIndex(h=>h.name.toUpperCase()===n.toUpperCase()&&!window.__yard.staged().spend.includes(h.uid));return i===-1?null:i+1})(%s)""" % json.dumps(name))

def kplay(name, target=None):
    i = hand_index(name)
    if i is None: raise RuntimeError(f"no {name}")
    cmd("key", key=str(i % 10)); cmd("wait", ms=150); cmd("key", key="p"); cmd("wait", ms=300)
    if target is not None:
        cmd("key", key=str(target)); cmd("wait", ms=300)
    cmd("idle"); cmd("wait", ms=300)

def kstage(name):
    i = hand_index(name)
    if i is None: raise RuntimeError(f"no {name}")
    cmd("key", key=str(i % 10)); cmd("wait", ms=150); cmd("key", key="s"); cmd("wait", ms=250)

def drunkchip():
    return ev("""(()=>{const e=document.querySelector('[data-region=player-plate] [data-drunk]');if(!e||!e.checkVisibility())return null;return {text:e.innerText.replace(/\\s+/g,' '),drunk:e.dataset.drunk,miss:e.dataset.drunkMiss??null,dead:e.dataset.drunkDead??null,next:e.dataset.nextDrunk??null,label:e.getAttribute('aria-label'),tip:e.dataset.tip??e.closest('[data-tip]')?.dataset.tip??null}})()""")

def marks():
    return ev("""[...document.querySelectorAll('[data-hand-uid]')].map(c=>({uid:+c.dataset.handUid,name:c.querySelector('.card-name,[data-card-name]')?.innerText ?? c.innerText.split('\\n')[1], miss: !!c.querySelector('[data-mark=miss],[data-miss],[data-card-mark=miss]'), dead: !!c.querySelector('[data-dead],[data-mark=dead],[data-card-mark=dead]'), refused: !!c.querySelector('[data-refused],[data-mark=refused],[data-card-mark=refused]'), attrs:[...c.querySelectorAll('*')].flatMap(e=>[...e.attributes].filter(a=>/miss|dead|refus|mark/.test(a.name)).map(a=>a.name+'='+a.value)).slice(0,6)}))""")
