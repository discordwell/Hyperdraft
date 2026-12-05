# The worst settled screen of each play by the audit rule (screen + cards at rest), and the raw count beside it.
import json, glob, os
for f in sorted(glob.glob(f"{os.path.dirname(os.path.abspath(__file__))}/out/*.jsonl")):
    tag = os.path.basename(f)[:-6]
    rows = [json.loads(l) for l in open(f)]
    st = [r for r in rows if "still" in r and r.get("view") == "encounter" and r.get("kind") in ("start", "moved", "staged")]
    if not st: continue
    w = max(st, key=lambda r: r["words"]["atRest"])
    over = [r["still"] for r in st if r["words"]["atRest"] > 30]
    flags = sorted({x for r in st for x in r["words"]["flags"]})
    print(f"{tag}: worst {w['words']['atRest']} ({w['still'][len(tag)+1:]}) raw {w['words']['raw']} n={len(st)} over30 {over} flags {flags[:3]}")
