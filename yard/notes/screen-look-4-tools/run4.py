# Look 4: a whole Act 1 run from the title, step by step, so a person chooses at every screen between fights.
#   python3 run4.py start <tag> <w> <h> <mouse|touch|keys>   fresh page, title, NEW RUN, REGULAR; stops at the first choice
#   python3 run4.py go <tag>                                 plays encounters by real input (sim's bot chooses) and stops
#                                                            at the next screen between fights, with a still and its facts
#   python3 run4.py press <tag> <css selector> [keys...]     a real press on that control (click, tap, or for keys: the
#                                                            keys given, else Tab until focus is on it, then Enter)
#   python3 run4.py shot <tag> <label>                       a still and the facts of what is on screen now
#   python3 run4.py hover <tag> <css selector> [i]           hover (or long-press, or Tab-focus) a part; the open tooltip
# State between calls: out/<tag>.state.json; the page in driver.mjs, the copy in brain.ts.
import json, sys, time
from dr3 import *
from play3 import Game

W4 = open(os.path.join(HERE, "w4.js")).read()


def load(tag):
    return json.load(open(f"{HERE}/out/{tag}.state.json"))


def save(st):
    json.dump(st, open(f"{HERE}/out/{st['tag']}.state.json", "w"))


class R(Game):
    def __init__(self, st):
        path = f"{HERE}/out/{st['tag']}.jsonl"
        keep = open(path).read() if os.path.exists(path) else ""
        super().__init__("run", st["w"], st["h"], st["mode"], "crack", st["tag"])
        self.log.write(keep); self.log.flush()
        self.log.close()
        self.log = open(f"{HERE}/out/{st['tag']}.jsonl", "a")
        self.st = st
        self.nstill = st.get("nstill", 0)
        self.turn = st.get("turn")

    def done(self):
        self.st["nstill"] = self.nstill
        self.st["turn"] = self.turn
        save(self.st)

    # Keys on the run screens: Tab to the control, then Enter (a real keyboard player's way to any control).
    def tab_to(self, sel, maxtabs=80):
        for i in range(maxtabs):
            hit = ev("""(s=>{const a=document.activeElement;return !!a && a!==document.body && (a.matches(s)||!!a.closest(s))})(%s)""" % json.dumps(sel))
            if hit: return i
            cmd("key", key="Tab"); cmd("wait", ms=40)
        return None

    def act_other(self, key):
        a = next((l["action"] for l in brain("legal") if l["key"] == key), None)
        if a is not None and a["t"] == "removeCard":
            self.press_sel("[data-open=remove]"); cmd("wait", ms=400)
            self.press_sel(f'[data-region=remove-dialog] [data-card-uid="{a["card"]}"]'); cmd("wait", ms=300)
        sel = f'[data-action-key="{key}"]'
        if center(sel) is None:
            self.note(f"no control carries {key}; acted by hook")
            ev(f"window.__yard.act({json.dumps(key)})")
            return
        self.press_sel(sel)

    def press_sel(self, sel, keys=None):
        if self.mode == "keys":
            if keys:
                for k in keys: cmd("key", key=k); cmd("wait", ms=120)
                return
            n = self.tab_to(sel)
            if n is None:
                self.note(f"KEYS: Tab never reached {sel}; clicked")
                c = center(sel)
                if c: cmd("click", x=c[0], y=c[1])
                return
            cmd("key", key="Enter")
            return
        # A lead past the row's right edge (1024 with five or six): press the row's arrow as a player would.
        for _ in range(4):
            out = ev("""(s=>{const e=document.querySelector(s);const row=document.querySelector('[data-region=leads]');if(!e||!row||!row.contains(e))return false;const r=e.getBoundingClientRect(),q=row.getBoundingClientRect();return r.right>q.right+2||r.left<q.left-2})(%s)""" % json.dumps(sel))
            if not out: break
            self.note(f"{sel} is past the lead row's edge: pressed the row's arrow")
            self.press(center("[data-control=more-leads]")); cmd("wait", ms=500)
        c = center(sel)
        if c is None: raise RuntimeError(f"nothing visible at {sel}")
        self.press(c)

    def facts(self):
        ev(W4)
        return ev("window.__w4.facts()")

    def screen(self, label):
        inject(); ev(W4)
        self.nstill += 1
        name = f"{self.tag}-{self.nstill:03d}-{label}"
        still(name)
        w = ev("window.__w3.count()")
        f = self.facts()
        rw = ev("window.__w4.runWords()")
        self.rec(still=name, words=w, runWords=rw, facts=f)
        print(f"  {name}: run words {rw['screen']} (cards {rw['cards']}, rules {rw['rules']}); audit {w['atRest']}" + (f" FLAGS {w['flags']}" if w["flags"] else ""), flush=True)
        print("   screen words:", rw["text"][:400], flush=True)
        return name, f

    def go(self, max_actions=2500):
        last = None
        for n in range(max_actions):
            err = idle()
            if err: self.note(f"idle timeout: {err}")
            o = obs(); s = o["screen"]; v = s["view"]
            body = ev("document.body.dataset.screen")
            if v == "encounter":
                cid = s["case"]["id"] if isinstance(s.get("case"), dict) else str(s.get("case"))
                if s["turn"] != self.turn or last != ("enc", cid):
                    last = ("enc", cid)
                    self.turn = s["turn"]
                    cmd("wait", ms=300)
                    self.moment("start")
                d = brain("next", policy="crack")
                a = d["action"]
                if a["t"] == "endTurn": pass
                beat_before = (s["stage"]["augie"], s["stage"]["place"]["plate"], s["stage"]["place"]["mirror"])
                try:
                    self.perform(d)
                except Exception as e:
                    self.note(f"input failed for {d['key']}: {str(e)[:200]}; acted by hook")
                    ev(f"window.__yard.act({json.dumps(d['key'])})")
                idle()
                took = self.sync([d["key"]])
                if took is None: return "mismatch"
                if took == []:
                    self.note(f"input did nothing for {d['key']}; acted by hook")
                    ev(f"window.__yard.act({json.dumps(d['key'])})"); idle()
                    if self.sync([d["key"]]) is None: return "mismatch"
                o2 = obs(); s2 = o2["screen"]
                if s2["view"] == "encounter" and s2["turn"] == self.turn and a["t"] != "endTurn":
                    beat_after = (s2["stage"]["augie"], s2["stage"]["place"]["plate"], s2["stage"]["place"]["mirror"])
                    if beat_after != beat_before: self.moment("moved")
                continue
            self.turn = None
            if body == "room9" or v == "over":
                return v
            # A screen between fights: stop for a person's choice.
            cmd("wait", ms=500)
            return v
        return "max"


def main():
    op, tag = sys.argv[1], sys.argv[2]
    if op == "start":
        w, h, mode = int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
        st = {"tag": tag, "w": w, "h": h, "mode": mode, "nstill": 0, "turn": None}
        save(st)
        open(f"{HERE}/out/{tag}.jsonl", "w").close()
        r = R(st)
        cmd("open", w=w, h=h, touch=(mode == "touch"))
        ev("localStorage.clear()"); ev("location.reload()"); cmd("wait", ms=1500)
        ev("(async()=>{for(let i=0;i<200&&!window.__yard;i++) await new Promise(r=>setTimeout(r,50)); await window.__yard.ready(); return 1})()")
        if mode == "touch": cmd("tap", x=5, y=5)
        else: cmd("click", x=5, y=5)
        cmd("wait", ms=300)
        r.screen("title")
        r.done()
        return
    st = load(tag)
    r = R(st)
    if op == "go":
        v = r.go()
        r.screen(v if v else "x")
        print("VIEW", v, flush=True)
    elif op == "press":
        sel = sys.argv[3]
        keys = sys.argv[4:] or None
        r.press_sel(sel, keys)
        cmd("wait", ms=500)
        has = ev("(()=>{try{window.__yard.observation();return true}catch(e){return false}})()")
        took = None
        if has:
            idle()
            if r.st.get("synced"): took = r.sync(None)
            else:
                save_ = ev("localStorage.getItem('yard.noir.save')")
                if save_:
                    ev("window.__yard.setSpeed('fast')")
                    brain("fromState", state=json.loads(save_)["state"], label=tag); r.st["synced"] = True; took = r.sync(None)
        print("took", took, flush=True)
        r.rec(press=sel, keys=keys, took=took)
    elif op == "shot":
        r.screen(sys.argv[3])
    elif op == "hover":
        sel = sys.argv[3]; i = int(sys.argv[4]) if len(sys.argv) > 4 else 0
        c = center(sel, i)
        if c is None: print("none", flush=True)
        else:
            if r.mode == "touch": cmd("longpress", x=c[0], y=c[1], ms=600)
            elif r.mode == "keys": r.tab_to(sel)
            else: cmd("move", x=c[0], y=c[1]); cmd("wait", ms=450)
            cmd("wait", ms=200)
            print(json.dumps(ev("(()=>{const t=document.querySelector('[role=tooltip]');return t&&t.checkVisibility()?t.innerText.replace(/\\s+/g,' '):null})()")), flush=True)
    elif op == "sync":
        print(r.sync(None))
    r.done()


if __name__ == "__main__":
    main()
