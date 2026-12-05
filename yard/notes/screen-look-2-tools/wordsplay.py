import json, re
from dr import *
games = [("t", "v2-first-turn", "first case"), ("c", "v2-cellar-open", "cellar"), ("s", "v2-sal", "Big Sal"), ("b", "v2-boss", "Ledger Cage")]
cmd("open", w=1440, h=900)
res = {}
for g, ref, title in games:
    keys = json.load(open(f"keys-{g}.json"))
    load(ref)
    rows = []
    def count(label):
        inject()
        wd = look("words")
        c = wd["counts"]
        texts = look("texts")
        clock = [t["text"] for t in texts if re.search(r"\bturn\s*\d|\bround\s*\d|\bheat\b|\btimer\b|\bclock\b|:\d\d\b", t["text"], re.I)]
        long = [t["text"] for t in texts if t["kind"] == "screen" and len([w for w in t["text"].split() if any(ch.isalpha() for ch in w)]) >= 5]
        rows.append({"at": label, "screen": c.get("screen", 0), "cards": c.get("cards", 0), "rules": c.get("tag:rules", 0), "line": c.get("tag:line", 0), "prompt": c.get("tag:prompt", 0), "byRegion": {k: len(v) for k, v in wd["byRegion"].items()}, "clock": clock, "long": long, "screenWords": " ".join(wd["by"].get("screen", []))})
    count("start")
    for i, k in enumerate(keys):
        r = ev("(async()=>{const r=await window.__yard.act(%s); await window.__yard.settle(); return r})()" % json.dumps(k))
        cmd("wait", ms=300)
        if obs()["screen"]["view"] != "encounter": break
        count(f"{i+1}:{k}")
    res[title] = rows
json.dump(res, open("wordsplay.json", "w"), indent=1)
for t, rows in res.items():
    ar = [r["screen"] + r["cards"] for r in rows]
    print(t, "screens", len(rows), "at rest min", min(ar), "max", max(ar), "screen-only max", max(r["screen"] for r in rows))
    worst = sorted(rows, key=lambda r: -(r["screen"] + r["cards"]))[:2]
    for w in worst: print("   worst", w["at"], w["screen"], "+", w["cards"], "rules", w["rules"], "line", w["line"], w["byRegion"]); print("      ", w["screenWords"])
    cl = [r for r in rows if r["clock"]]
    print("   clock words:", [(r["at"], r["clock"]) for r in cl][:5])
    lg = [r for r in rows if r["long"]]
    print("   long blocks:", [(r["at"], r["long"]) for r in lg][:6])
    over = [r for r in rows if r["screen"] + r["cards"] > 30]
    print("   over 30:", [(r["at"], r["screen"], r["cards"]) for r in over])
