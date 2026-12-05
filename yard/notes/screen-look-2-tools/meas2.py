# States at three sizes: shot, rects of interface parts, cut text, overlaps, words. Writes meas2.json.
import json
from dr import *
STATES = ["v2-crowd5", "v2-elite", "v2-cellar", "v2-boss", "v2-fulton", "v2-homburg", "v2-roofs", "v2-tell-after", "v2-first-turn", "v2-drunk"]
SIZES = [(1440, 900), (1280, 720), (1024, 768)]
out = {}
for (w, h) in SIZES:
    cmd("open", w=w, h=h)
    for s in STATES:
        load(s)
        name = f"m-{s}-{w}x{h}"
        still(name)
        inject()
        out[name] = {"shot": f"shots/{name}.png", "rects": ev("window.__look.rects()"), "cut": look("cut"), "overlaps": look("overlaps"), "words": look("words")["counts"]}
json.dump(out, open("meas2.json", "w"))
for k, v in out.items():
    ov = [o for o in v["overlaps"] if o.get("note") != "two cards"]
    print(k, "words", v["words"], "cut", len(v["cut"]), [c["text"][:30] for c in v["cut"]][:4], "overlaps", len(ov), [(o["a"], o["b"]) for o in ov][:4])
