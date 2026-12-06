# Look 3: play an Act 1 case in the browser from its first turn to its end by real input (mouse drags and clicks,
# touch drags and taps, or keys), choosing with sim's greedy bot ("crack") or this look's fight-only player ("fight").
# At every turn start and again before the spend is staged: a still, the word count, the geometry check, and the
# sweep (every legal spend staged in the page, the page read from its visible text, compared with the engine's real
# end of turn for that spend). After every action the page's observation must follow from the action meant (lockstep).
# Usage: python3 play3.py <case> <w> <h> <mouse|touch|keys> <crack|fight> [tag]
import json, re, sys, time
from dr3 import *

SPEED = os.environ.get("SPEED", "fast")
SOUND = os.environ.get("SOUND") == "1"
NOSWEEP = os.environ.get("NOSWEEP") == "1"
HIT = {"fist", "knife", "club", "hook", "bite", "bottle", "gun", "flame", "water"}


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
            m = re.search(r"\d+", x["text"] or "")
            r[x["status"]] = r.get(x["status"], 0) + (int(m.group()) if m else 0)
    return r


def page_arrive(chips):
    n = 0
    for c in chips:
        if c["sym"] in ("arrive", "again") and not c["struck"]:
            m = re.search(r"\d+", c["own"] or "")
            n += int(m.group()) if m else 0
    return n


def compare(page, res, staged):
    probs = []
    rows = {r["uid"]: r for r in page["rows"] if r["uid"] is not None}
    if res.get("refused"): return ["refused by the engine"]
    acted = {a["uid"]: a for a in res["actors"] if a["uid"] is not None}
    scene = next((a for a in res["actors"] if a["uid"] is None), None)
    for uid, r in rows.items():
        ph = page_hits(r["chips"])
        a = acted.get(uid)
        want = list(a["hits"]) if a else []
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
    loose = [c for c in page["loose"] if not c["tell"]]
    sh = page_hits(loose)
    swant = scene["hits"] if scene else []
    if sh != swant:
        probs.append(f"scene: chips hit {sh}, lands {swant}")
    sa = page_arrive(loose)
    swa = len(scene["arrived"]) if scene else 0
    if sa != swa:
        probs.append(f"scene: arrive chips {sa}, arrives {swa}")
    h = page["heart"]
    if res["closed"]:
        if h is not None: probs.append(f"case closes first but the tag shows {h['text']}")
        if staged and page["endTurn"] and "CLOSE" not in (page["endTurn"]["text"] or "").upper(): probs.append(f"case closes but END TURN reads {page['endTurn']['text']}")
    else:
        if staged and page["endTurn"] and "CLOSE" in (page["endTurn"]["text"] or "").upper(): probs.append("END TURN reads CLOSE but the case does not close")
        if h is None:
            if res["total"] > 0: probs.append(f"no tag, but {res['total']} hits land ({res['pastBlock']} past Block)")
        else:
            m = re.search(r"\d+", h["text"] or "")
            n = int(m.group()) if m else 0
            if h["floor"]:
                if res["pastBlock"] < n: probs.append(f"floor tag {h['text']} but only {res['pastBlock']} lands")
            elif n != res["pastBlock"]:
                probs.append(f"tag {h['text']} but {res['pastBlock']} lands past Block (total {res['total']})")
            if res["total"] == 0 and not h["floor"]: probs.append(f"tag {h['text']} but nothing lands")
    if res.get("lostBefore"): probs.append(f"note: {res['lostBefore']} HP lost before the enemy turn")
    return probs


def tell_check(page, res):
    """The tell chip's count against who really arrives (in the Scene's act or as the wave)."""
    tells = [c for c in page["loose"] if c["tell"]]
    if not tells:
        n = len(res.get("waveArrived") or [])
        return [f"untold: a wave of {n} arrives with no tell"] if n and not res["closed"] else []
    shown = sum(int(m.group()) for c in tells for m in [re.search(r"\d+", c["own"] or "")] if m)
    bound = any("≤" in (c["own"] or "") for c in tells)
    arrived = len(res.get("waveArrived") or [])
    if res["closed"]: return []
    if bound:
        return [] if arrived <= shown else [f"tell ≤{shown} but {arrived} arrive"]
    return [] if arrived == shown else [f"tell {shown} but {arrived} arrive"]


class Game:
    def __init__(self, case, w, h, mode, policy, tag):
        self.case, self.w, self.h, self.mode, self.policy, self.tag = case, w, h, mode, policy, tag
        self.log = open(f"{HERE}/out/{tag}.jsonl", "w")
        self.notes = []
        self.turn = None
        self.nstill = 0
        self.sweeps = []

    def rec(self, **kw):
        self.log.write(json.dumps(kw) + "\n"); self.log.flush()

    def note(self, s):
        print(f"  [{self.tag}] {s}", flush=True)
        self.notes.append(s)
        self.rec(note=s)

    # ---- real input
    def press(self, pt):
        if self.mode == "touch": cmd("tap", x=pt[0], y=pt[1])
        else: cmd("click", x=pt[0], y=pt[1])

    def drag(self, a, b):
        if self.mode == "touch": cmd("tdrag", **{"from": a, "to": b, "steps": 10})
        else:
            cmd("move", x=a[0], y=a[1]); cmd("wait", ms=60)
            cmd("drag", **{"from": a, "to": b, "steps": 10, "hold": 90})
            cmd("move", x=b[0], y=40); cmd("wait", ms=80)

    def hand_index(self, uid):
        o = obs()
        staged = ev("window.__yard.staged().spend")
        hand = [x["uid"] for x in o["screen"]["hand"]]
        return hand.index(uid) + 1 if uid in hand else None

    def act_play(self, a):
        uid, tgt = a["card"], a["target"]
        if self.mode == "keys":
            i = self.hand_index(uid)
            cmd("key", key=str(i % 10)); cmd("wait", ms=150); cmd("key", key="p"); cmd("wait", ms=250)
            idle()
            if tgt is not None and uid in [x["uid"] for x in obs()["screen"]["hand"]]:
                n = [e["uid"] for e in obs()["screen"]["enemies"]].index(tgt) + 1
                cmd("key", key=str(n)); cmd("wait", ms=250)
            return
        p = card_point(uid)
        if p is None: raise RuntimeError(f"card {uid} not visible")
        to = enemy_point(tgt) if tgt is not None else [int(self.w * 0.5), int(self.h * 0.38)]
        self.drag(p, to)

    def act_end(self, a, key):
        for i, uid in enumerate(a["spend"]):
            if ev(f'!!document.querySelector(\'[data-staged="true"][data-card-uid="{uid}"]\')'): continue
            if self.mode == "keys":
                n = self.hand_index(uid)
                cmd("key", key=str(n % 10)); cmd("wait", ms=150); cmd("key", key="s"); cmd("wait", ms=250)
            else:
                p = card_point(uid); s = slot_point(i)
                if p is None or s is None: raise RuntimeError(f"spend {uid} or slot {i} not visible")
                self.drag(p, s); cmd("wait", ms=200)
        if a["optionalFirst"]:
            c = center("[data-control=optional-first]")
            if c: self.press(c)
            else: self.note("optionalFirst: no control on the page")
        cmd("wait", ms=250)
        staged = ev("window.__yard.staged()")
        if sorted(staged["spend"]) != sorted(a["spend"]):
            self.note(f"staging by input gave {staged} for {a['spend']}")
        self.moment("staged")
        if self.mode == "keys":
            cmd("key", key="e"); cmd("wait", ms=250)
            if ev("!!document.querySelector('[data-arms]')") and ev("window.__yard.idle()") and obs()["screen"].get("turn") == self.turn: cmd("key", key="e")
            return
        btn = center("[data-region=end-turn] button")
        self.press(btn); cmd("wait", ms=300)
        # A guarded END TURN arms on the first press (THIS KILLS YOU. PRESS AGAIN).
        armed = ev("(()=>{const b=document.querySelector('[data-region=end-turn] button');return b?b.innerText:null})()")
        if armed and "AGAIN" in armed.upper():
            self.note(f"END TURN armed: {armed!r}")
            self.moment("armed")
            self.press(center("[data-region=end-turn] button"))
        anyway = ev("""(()=>{const b=[...document.querySelectorAll('[data-region=end-turn] button')].find(b=>/END ANYWAY/i.test(b.innerText));if(!b)return null;const r=b.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]})()""")
        if anyway:
            self.note("END TURN asked: BACK / END ANYWAY (nothing staged though a card would place)")
            self.moment("asked")
            self.press(anyway)

    def act_other(self, key):
        sel = f'[data-action-key="{key}"]'
        c = center(sel)
        if c is None:
            self.note(f"no control carries {key}; acted by hook")
            ev(f"window.__yard.act({json.dumps(key)})")
            return
        self.press(c)

    def perform(self, d):
        a = d["action"]
        if a["t"] == "play": self.act_play(a)
        elif a["t"] == "endTurn": self.act_end(a, d["key"])
        else: self.act_other(d["key"])

    # ---- reads
    def moment(self, kind):
        inject()
        o = obs()
        s = o["screen"]
        self.nstill += 1
        name = f"{self.tag}-{self.nstill:02d}-t{s.get('turn', 'x')}-{kind}"
        still(name)
        w = ev("window.__w3.count()")
        g = ev("window.__g3.check()")
        g4 = ev("window.__g4.check()") if s["view"] == "encounter" else None
        page = ev("window.__look2.read()") if s["view"] == "encounter" else None
        st = s.get("stage") if s["view"] == "encounter" else None
        self.rec(still=name, kind=kind, turn=s.get("turn"), words=w, geo=g, g4=g4, page=page, stage=st, hp=o["run"]["hp"], view=s["view"])
        flag = f"words {w['atRest']} (raw {w['raw']})" + (f" FLAGS {w['flags']}" if w["flags"] else "")
        if g["problems"]: flag += f" GEO {g['problems'][:6]}"
        if g4 and g4["problems"]: flag += f" CROSS {g4['problems'][:6]}"
        print(f"  {name}: {flag}", flush=True)
        return name

    def sweep(self, label):
        if NOSWEEP: return
        inject()
        legal = ev("window.__yard.legal().map(l=>l.key)")
        ends = [k for k in legal if k.startswith("endTurn:")]
        out = brain("outcomes")
        res = {x["key"]: x for x in out["results"]}
        bad = []
        for k in ends:
            spend, of = parse(k)
            ev(f"window.__yard.stage({json.dumps(spend)}, {'true' if of else 'false'})")
            ev("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,60))))")
            page = ev("window.__look2.read()")
            if k not in res: bad.append((k, ["no Node result"])); continue
            probs = compare(page, res[k], len(spend) > 0 or of) + tell_check(page, res[k])
            probs = [p for p in probs if not p.startswith("note")]
            if res[k].get("outcome") == "over" and page["heart"]:
                # You die in the enemy turn: the hits after the killing one never land. The tag is the whole turn's.
                m = re.search(r"\d+", page["heart"]["text"] or "")
                if m and int(m.group()) >= res[k]["hpBefore"]:
                    probs = [p for p in probs if not (p.startswith("tag ") or "lands []" in p)] + (["note: dies"] if False else [])
            if probs: bad.append((k, probs, page["heart"]["text"] if page["heart"] else None, res[k]["pastBlock"]))
        ev("window.__yard.stage([], false)")
        ev("new Promise(r=>requestAnimationFrame(()=>setTimeout(r,80)))")
        self.sweeps.append({"at": label, "n": len(ends), "closing": sum(1 for k in ends if res.get(k, {}).get("closed")), "bad": bad})
        self.rec(sweep=label, n=len(ends), bad=bad)
        print(f"  sweep {label}: {len(ends)} staged, {len(bad)} differ", flush=True)
        for b in bad[:6]: print("     ", b, flush=True)

    def drinkread(self):
        o = obs(); s = o["screen"]
        chip = ev("""(()=>{const e=document.querySelector('[data-region=drunk]');if(!e||!e.checkVisibility())return null;return {text:e.innerText.replace(/\\s+/g,' '),drunk:e.dataset.drunk,next:e.dataset.nextDrunk??null,miss:e.dataset.drunkMiss??null,dead:e.dataset.drunkDead??null,label:e.getAttribute('aria-label')}})()""")
        pm = ev("""[...document.querySelectorAll('[data-hand-uid]')].map(c=>({uid:+c.dataset.handUid,misses:c.dataset.misses==='true',label:(c.querySelector('[data-select]')||c).getAttribute('aria-label')}))""")
        hand = [{"uid": h["uid"], "name": h["name"], "type": h["type"], "miss": h["miss"], "dead": h["deadSymbols"], "refused": h["refused"], "playable": h["playable"]} for h in s["hand"]]
        legal = [l["key"] for l in brain("legal")]
        spendable = sorted({int(x) for k in legal if k.startswith("endTurn:") for x in k[8:].replace(":opt", "").split(",") if x})
        self.rec(drunkread=True, turn=s["turn"], drunk=s["drunk"], drinking=s["drinking"], chip=chip, hand=hand, pagemarks=pm, spendable=spendable)
        print(f"    drunk {s['drunk']} chip {chip and chip['text']} hand {[(h['name'], h['miss'], h['dead'], h['refused'], h['playable']) for h in hand]} spendable {spendable}", flush=True)

    # ---- the game
    def sync(self, hint):
        o = obs()
        r = brain("sync", obs=o, hint=hint)
        if r.get("mismatch"):
            self.note(f"MISMATCH after {hint}: the page's observation follows from no legal actions")
            return None
        if hint and r["took"] != hint:
            self.note(f"meant {hint}, the page took {r['took']}")
        return r["took"]

    def run(self, max_actions=400):
        cmd("open", w=self.w, h=self.h, touch=(self.mode == "touch"))
        if self.mode == "touch": cmd("tap", x=5, y=5)
        else: cmd("click", x=5, y=5)
        if self.case.startswith("save:"):
            # A grown deck (grown.ts): the page's own save slot, resumed by a press on CONTINUE.
            env = open(self.case[5:]).read()
            ev(f"localStorage.setItem('yard.noir.save', {json.dumps(env)})")
            ev("location.reload()")
            cmd("wait", ms=1500)
            ev("(async()=>{for(let i=0;i<200&&!window.__yard;i++) await new Promise(r=>setTimeout(r,50)); await window.__yard.ready(); return 1})()")
            self.press([5, 5]); cmd("wait", ms=300)
            ev("window.__yard.setSpeed('fast')")
            self.press(center("[data-control=continue]")); cmd("wait", ms=1900)
            idle()
            brain("fromState", state=json.loads(env)["state"], label=self.tag)
        else:
            ev(f"(async()=>{{window.__yard.setSpeed({json.dumps(SPEED)}); await window.__yard.load({{firstTurn:{json.dumps(self.case)}}}); await window.__yard.settle(); return 1}})()")
            cmd("wait", ms=1900)
            brain("firstTurn", case=self.case)
        if self.sync(None) is None: return
        ev("window.__yardAudio && window.__yardAudio.drain()")
        for n in range(max_actions):
            err = idle()
            if err: self.note(f"idle timeout: {err}")
            o = obs()
            s = o["screen"]
            if s["view"] != "encounter":
                cmd("wait", ms=600)
                self.moment("end")
                self.rec(end=s["view"], hp=o["run"]["hp"])
                print(f"  END {self.tag}: {s['view']} hp {o['run']['hp']}", flush=True)
                break
            if s["turn"] != self.turn:
                self.turn = s["turn"]
                if self.turn > 1: cmd("wait", ms=400)
                self.moment("start")
                if self.policy == "drink": self.drinkread()
                self.sweep(f"t{self.turn} start")
            d = brain("next", policy=self.policy)
            a = d["action"]
            if a["t"] == "endTurn":
                self.sweep(f"t{self.turn} before spend")
            beat_before = (s["stage"]["augie"], s["stage"]["place"]["plate"], s["stage"]["place"]["mirror"])
            try:
                self.perform(d)
            except RuntimeError as e:
                self.note(f"input failed for {d['key']}: {str(e)[:200]}; acted by hook")
                ev(f"window.__yard.act({json.dumps(d['key'])})")
            err = idle()
            if err: self.note(f"idle timeout after {d['key']}: {err}")
            if self.policy == "drink" and a["t"] == "play" and a.get("target") is not None:
                before = {e["uid"]: e["hp"] + e["block"] for e in s["enemies"]}
                o3 = obs()
                after = {e["uid"]: e["hp"] + e["block"] for e in o3["screen"]["enemies"]} if o3["screen"]["view"] == "encounter" else {}
                card = next((h for h in s["hand"] if h["uid"] == a["card"]), None)
                self.rec(drinkplay=d["key"], card=card and card["name"], miss=card and card["miss"], target=a["target"], before=before.get(a["target"]), after=after.get(a["target"]))
                print(f"    played {card and card['name']} miss={card and card['miss']}: target {before.get(a['target'])} -> {after.get(a['target'])}", flush=True)
            took = self.sync([d["key"]])
            if SOUND:
                cmd("wait", ms=300)
                snd = ev("window.__yardAudio ? window.__yardAudio.drain().map(e=>e.sound+':'+e.outcome) : null")
                cues = ev("window.__yard.cues()")
                self.rec(action=d["key"], t=a["t"], sounds=snd, cues=cues)
                print(f"    {d['key']}: {snd}", flush=True)
            if took is None: break
            if took == []:
                self.note(f"input did nothing for {d['key']} ({a['t']}); acted by hook")
                ev(f"window.__yard.act({json.dumps(d['key'])})")
                idle()
                if self.sync([d["key"]]) is None: break
            o2 = obs(); s2 = o2["screen"]
            if s2["view"] == "encounter" and s2["turn"] == self.turn and a["t"] != "endTurn":
                beat_after = (s2["stage"]["augie"], s2["stage"]["place"]["plate"], s2["stage"]["place"]["mirror"])
                if beat_after != beat_before: self.moment("moved")
        snd = ev("window.__yardAudio ? window.__yardAudio.drain().map(e=>e.sound+':'+e.outcome) : null")
        cues = ev("window.__yard.cues()")
        errs = cmd("errors", clear=True)["errors"]
        self.rec(keys=brain("keys")["keys"], sounds=snd, cues=cues, errors=errs, notes=self.notes, sweeps=[{"at": x["at"], "n": x["n"], "closing": x["closing"], "bad": len(x["bad"])} for x in self.sweeps])
        tot = sum(x["n"] for x in self.sweeps); bad = sum(len(x["bad"]) for x in self.sweeps)
        print(f"  DONE {self.tag}: {len(self.sweeps)} sweeps, {tot} staged, {bad} differ; errors {errs[:3]}", flush=True)


if __name__ == "__main__":
    case, w, h, mode, policy = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]
    tag = sys.argv[6] if len(sys.argv) > 6 else f"{case[:14]}-{policy}-{w}"
    os.makedirs(f"{HERE}/out", exist_ok=True)
    t = time.time()
    Game(case, w, h, mode, policy, tag).run()
    print(f"  {time.time()-t:.0f}s", flush=True)
