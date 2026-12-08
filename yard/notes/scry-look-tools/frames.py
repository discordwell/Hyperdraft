# Every screen with a control that moves on, opened once from a recorded frame (loops/frames.jsonl) or a set-up state,
# then swept over window sizes in CSS pixels (a window at 110% or 125% zoom is a smaller one); at each size moveon.js
# lists the controls and whether each stands whole and uncovered. Run on its own driver (DRIVER_PORT=4879).
import json, os, sys
from dr import d, js, HERE

ROOT = os.path.abspath(os.path.join(HERE, "../.."))
FRAMES = [json.loads(l) for l in open(os.path.join(ROOT, "loops/frames.jsonl"))]
MOVERS = open(os.path.join(HERE, "moveon.js")).read() + ";true"
SETUP = open(os.path.join(HERE, "setup.js")).read() + ";true"
WIDTHS = [1024, 1093, 1152, 1229, 1280, 1309, 1366, 1440, 1512, 1536, 1600, 1680, 1745, 1920]
HEIGHTS = [576, 600, 614, 640, 691, 720, 768, 800, 818, 864, 900, 982, 1080, 1200]


def frame(pred):
    return next(f for f in FRAMES if pred(f))


def load(f, place=False):
    js(f"window.__yard.loadSave({json.dumps(f['save'])})")
    if place:
        js(f"window.__yard.place({json.dumps(f['tags'])})")
    d("wait", ms=600)


def tagged(*tags):
    return lambda f: all(t in f["tags"] for t in tags)


def scry11():
    js('window.__yard.load({newRun:{difficulty:"hard",seed:31}},{save:true})')
    js(SETUP)
    js("""window.__setup({add:[["canvass"],["canvass",true],["tip_off"],["peephole"],["eyes_open"],["stakeout"],["paper_trail"]], relics:["pocket_loupe"],
 hand:["canvass","canvass","stakeout","jab","duck"], window:["snoop","case_file","gumshoe","sweet_talk"], unseen:["rough_up","shot_of_rye","tip_off","peephole","jab","duck","eyes_open","paper_trail","hangover"]})""")
    key = js("window.__yard.legal().find(l => l.name.includes('Canvass+') || l.key.includes('play'))?.key")
    plays = js("window.__yard.legal().map(l=>l.key+'|'+l.name)")
    up = next(p.split("|")[0] for p in plays if "Canvass+" in p)
    js(f"window.__yard.act({json.dumps(up)})")
    d("wait", ms=600)


def tipoff():
    js('window.__yard.load({newRun:{difficulty:"hard",seed:31}},{save:true})')
    js(SETUP)
    js("""window.__setup({add:[["tip_off"]], hand:["tip_off","jab","duck","snoop","case_file"]})""")
    plays = js("window.__yard.legal().map(l=>l.key+'|'+l.name)")
    up = next(p.split("|")[0] for p in plays if "Tip-Off" in p)
    js(f"window.__yard.act({json.dumps(up)})")
    d("wait", ms=600)


def lead_card():
    f = frame(tagged("screen:district"))
    load(f, place=True)
    pin = js("(()=>{const e=document.querySelector('[data-station]:not([data-elite=true])'); if(!e) return null; e.click(); return e.dataset.station})()")
    d("wait", ms=500)
    return pin


def day_off(off):
    f = frame(lambda f: "screen:office" in f["tags"] and "act:1" in f["tags"])
    load(f)
    d("key", key="Escape")
    js(f"document.querySelector('[data-ask-off={off}]')?.click()")
    d("wait", ms=600)


SCREENS = [
    ("fight", lambda: load(frame(tagged("turn-start")))),
    ("scry-frame", lambda: load(frame(tagged("choice:scryPlace")))),
    ("scry-11", scry11),
    ("exhaust", lambda: load(frame(tagged("choice:exhaustFromHand")))),
    ("reward", lambda: load(frame(tagged("screen:reward")))),
    ("boss-relics", lambda: load(frame(tagged("choice:bossRelic")))),
    ("elite-relic", lambda: load(frame(tagged("choice:eliteRelic")))),
    ("fence", lambda: load(frame(tagged("screen:shop")))),
    ("study", lambda: load(frame(tagged("screen:study")))),
    ("office", lambda: load(frame(lambda f: "screen:office" in f["tags"] and "act:1" in f["tags"]))),
    ("map", lambda: load(frame(tagged("screen:map")), place=True)),
    ("district-lead", lead_card),
    ("file", lambda: load(frame(tagged("screen:file")), place=True)),
    ("study-look", lambda: day_off("study")),
    ("rest-look", lambda: day_off("rest")),
    ("fence-look", lambda: day_off("fence")),
    ("won", lambda: load(frame(tagged("screen:won")))),
    ("lost", lambda: load(frame(tagged("screen:lost")))),
]

only = sys.argv[1:] or None
d("open", w=1440, h=900)
report = {}
for name, opener in SCREENS:
    if only and name not in only:
        continue
    d("viewport", w=1440, h=900)
    opener()
    js(MOVERS)
    probs = []
    shown = set()
    for w in WIDTHS:
        for h in HEIGHTS:
            d("viewport", w=w, h=h)
            js("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            m = js("window.__movers()")
            live = [c for c in m["controls"] if not c["inert"] and not c["disabled"]]
            if not [c for c in live if c["key"] != "(unmarked)"]:
                probs.append(f"{w}x{h}: no marked control")
            for c in live:
                shown.add(c["key"])
                if not c["whole"] or c["hits"] < 5:
                    probs.append(f"{w}x{h}: {c['key']} '{c['text'][:14]}' {'cut' if not c['whole'] else ''} hits{c['hits']} at {c['x']},{c['y']} {c['w']}x{c['h']}")
            if (w, h) in ((1024, 576), (1024, 600), (1280, 720), (1920, 1080), (1152, 720)):
                d("shot", name=f"fr-{name}-{w}x{h}")
    report[name] = {"controls": sorted(shown), "problems": probs}
    print(f"{name:14s} controls {sorted(shown)} problems {len(probs)}", probs[:4])
json.dump(report, open(os.path.join(HERE, "out", "frames-sweep.json"), "w"), indent=1)
print("errors", d("errors", clear=True)["errors"][:8])
