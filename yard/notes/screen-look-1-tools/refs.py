import json
from dr import *
REFS = ["v2-first-turn","v2-tell","v2-tell-after","v2-elite","v2-boss","v2-cellar","v2-sal","v2-cellar-open","v2-crowd","v2-aim"]
SIZES = [(1440,900),(1280,720),(1024,768)]
out = {}
for (w,h) in SIZES:
    cmd("open", w=w, h=h)
    for r in REFS:
        load(r)
        still(f"ref-{r}-{w}x{h}")
        inject()
        wd = look("words")
        cut = look("cut")
        ov = look("overlaps")
        out[f"{r}@{w}"] = {"counts": wd["counts"], "byRegion": {k: len(v) for k,v in wd["byRegion"].items()}, "screen": " ".join(wd["by"].get("screen", [])), "cards": " ".join(wd["by"].get("cards", [])), "tags": {k: " ".join(v) for k,v in wd["by"].items() if k.startswith("tag:")}, "cut": cut, "overlaps": ov}
    print("done", w, cmd("errors", clear=True))
json.dump(out, open("refs.json","w"), indent=1)
