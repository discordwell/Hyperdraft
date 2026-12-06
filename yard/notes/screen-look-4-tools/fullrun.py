# Look 3: a whole Act 1 run from the title to the summary by real input (mouse clicks and drags, or touch taps and
# drags). The run is the page's own (its own random seed, NEW RUN and the difficulty pressed on the title); the Node
# copy starts from the page's own save, read once after the run starts, and the e2e player (sim's greedy bot, steered
# to visit each off-duty choice) chooses. A still and the word count on every new screen and every encounter turn.
# Usage: python3 fullrun.py <w> <h> <mouse|touch> <tag> <offduty,...>
import json, sys, time
from dr3 import *
from play3 import Game


class Run(Game):
    def __init__(self, w, h, mode, tag, plan):
        super().__init__("run", w, h, mode, "crack", tag)
        self.plan = plan
        self.views = []

    def act_other(self, key):
        a = next((l["action"] for l in brain("legal") if l["key"] == key), None)
        if a is not None and a["t"] == "removeCard":
            self.press(center("[data-open=remove]")); cmd("wait", ms=400)
            self.press(center(f'[data-region=remove-dialog] [data-card-uid="{a["card"]}"]')); cmd("wait", ms=300)
        return super().act_other(key)

    def full(self, max_actions=3000):
        cmd("open", w=self.w, h=self.h, touch=(self.mode == "touch"))
        ev("localStorage.clear()")
        ev("location.reload()")
        cmd("wait", ms=1500)
        ev("(async()=>{for(let i=0;i<200&&!window.__yard;i++) await new Promise(r=>setTimeout(r,50)); await window.__yard.ready(); return 1})()")
        self.press([5, 5]); cmd("wait", ms=300)
        self.screen("title")
        self.press(center("[data-control=new-run]")); cmd("wait", ms=700)
        self.screen("new-run")
        self.press(center("[data-control=regular]")); cmd("wait", ms=500)
        ev("window.__yard.setSpeed('fast')")
        save = json.loads(ev("localStorage.getItem('yard.noir.save')"))
        brain("fromState", state=save["state"], plan={"offDuty": self.plan}, label=self.tag)
        idle()
        if self.sync(None) is None: return
        last = None
        for n in range(max_actions):
            err = idle()
            if err: self.note(f"idle timeout: {err}")
            o = obs(); s = o["screen"]; v = s["view"]
            cid = (s.get("case") or {}).get("id", "") if isinstance(s.get("case"), dict) else str(s.get("case") or "")
            key = (v, s.get("turn"), cid) if v == "encounter" else (v, o["run"].get("day"))
            if key != last:
                last = key
                cmd("wait", ms=300)
                self.screen(v if v != "encounter" else f"enc-{cid[:12]}-t{s.get('turn')}")
            if v == "over":
                break
            d = brain("next", policy="crack")
            try:
                self.perform(d)
            except Exception as e:
                self.note(f"input failed for {d['key']}: {str(e)[:200]}; acted by hook")
                ev(f"window.__yard.act({json.dumps(d['key'])})")
            idle()
            took = self.sync([d["key"]])
            if took is None: break
            if took == []:
                # Screens with a hold (the intro card, Room 9) take a press before their buttons.
                self.note(f"input did nothing for {d['key']}; acted by hook")
                ev(f"window.__yard.act({json.dumps(d['key'])})")
                idle()
                if self.sync([d["key"]]) is None: break
        # Past the end: Room 9 then the summary.
        for _ in range(3):
            b = ev("document.body.dataset.screen")
            self.screen(f"after-{b}")
            nxt = center("[data-control=room9-next]")
            if b == "room9" and nxt: self.press(nxt); cmd("wait", ms=800); continue
            break
        snd = ev("window.__yardAudio ? window.__yardAudio.drain().map(e=>e.sound+':'+e.outcome) : null")
        errs = cmd("errors", clear=True)["errors"]
        self.rec(sounds=snd, errors=errs, notes=self.notes, views=self.views)
        print(f"  DONE {self.tag}: views {self.views}; errors {errs[:3]}", flush=True)

    def screen(self, label):
        inject()
        self.nstill += 1
        name = f"{self.tag}-{self.nstill:03d}-{label}"
        still(name)
        w = ev("window.__w3.count()")
        b = ev("document.body.dataset.screen")
        self.views.append(b)
        self.rec(still=name, words=w, body=b)
        print(f"  {name}: words {w['atRest']} (raw {w['raw']})" + (f" FLAGS {w['flags']}" if w["flags"] else ""), flush=True)


if __name__ == "__main__":
    w, h, mode, tag = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3], sys.argv[4]
    plan = sys.argv[5].split(",") if len(sys.argv) > 5 else ["fence", "rest", "study", "fence"]
    os.makedirs(f"{HERE}/out", exist_ok=True)
    t = time.time()
    Run(w, h, mode, tag, plan).full()
    print(f"  {time.time()-t:.0f}s", flush=True)
