# Each still: how close the nearest fighter's drawn box comes to Augie's feet (x), in shares of the plate's width.
import json, sys, glob, os
for f in sorted(glob.glob(f"{os.path.dirname(os.path.abspath(__file__))}/out/*.jsonl")):
    tag = os.path.basename(f)[:-6]
    if sys.argv[1:] and tag not in sys.argv[1:]: continue
    worst = None
    for l in open(f):
        d = json.loads(l)
        if "still" not in d or d.get("view") != "encounter" or not d["geo"].get("figures") or d.get("kind") == "staged": continue
        figs = d["geo"]["figures"]; plate = d["geo"]["plate"]
        aug = next((x for x in figs if x["who"] == "augie"), None)
        if not aug or not plate: continue
        en = [x for x in figs if x["kind"] == "fighter" and x["who"] != "augie"]
        if not en: continue
        gap = min(abs(x["x"] - aug["x"]) for x in en) / plate["w"]
        if worst is None or gap < worst[0]: worst = (round(gap, 3), d["still"], d["stage"]["augie"]["pose"], len(en))
    if worst: print(tag, worst)
