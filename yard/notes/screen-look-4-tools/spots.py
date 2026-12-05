# Each still: Augie's drawn pose and spot against the observation's stage.augie; people and waiting figures present.
import json, sys, glob, os
def spot(a):
    return a if isinstance(a, (int, float)) else a["x"]
for f in sorted(glob.glob(f"{os.path.dirname(os.path.abspath(__file__))}/out/*.jsonl")):
    tag = os.path.basename(f)[:-6]
    if sys.argv[1:] and tag not in sys.argv[1:]: continue
    for l in open(f):
        d = json.loads(l)
        if "still" not in d or d.get("view") != "encounter" or not d.get("stage") or not d["geo"].get("figures"): continue
        st, g = d["stage"], d["geo"]
        figs = g["figures"]; plate = g["plate"]
        aug = next((x for x in figs if x["who"] == "augie"), None)
        out = []
        if aug and plate:
            want = plate["x"] + spot(st["augie"]["at"]) * plate["w"]
            if abs(aug["x"] - want) > 3 and d.get("kind") != "staged": out.append(f"augie x {aug['x']} want {round(want)}")
            if aug["pose"] != st["augie"]["pose"] and d.get("kind") != "staged": out.append(f"augie pose {aug['pose']} want {st['augie']['pose']}")
        np = len([x for x in figs if x["kind"] == "person"]); wp = len(st.get("people") or [])
        if np != wp: out.append(f"people drawn {np}, stage {wp}")
        nw = len([x for x in figs if x["kind"] == "waiting"]); ww = len(st.get("waiting") or [])
        if nw != ww: out.append(f"waiting drawn {nw}, stage {ww}")
        if out: print(tag, d["still"], out)
