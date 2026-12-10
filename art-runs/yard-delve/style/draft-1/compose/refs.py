#!/usr/bin/env python3
"""The built treatment's own references, to print its measures beside: the game's references file
(docs/yard/delve/style/references.json, the print's) with its references swapped for the research's measures of the
voxel and toy-block games whose look this treatment is of (docs/yard/delve/research/references/references.json, T1's
measures by the art check's own measure.py). Its anchors (the picked style's floor, the accepted plates and screens,
the outline line, the discarded palettes) are the game's, unchanged.

  python3 refs.py            write ../references.voxel.json
  python3 refs.py --check    exit 1 if the file on disk differs

Left out on purpose: the founder and its spin-offs (LN7), Teardown (its path-traced block light is on research.md's
list of looks owned by one work), Terraria (pixel art, not a built look), Cloudpunk and Hytale (night-dark sets).
"""
import json
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[4]
T1 = REPO / "docs/yard/delve/research/references/references.json"
GAME = REPO / "docs/yard/delve/style/references.json"
OUT = HERE.parent / "references.voxel.json"
SETS = ["cube-world", "trove", "veloren", "dragon-quest-builders-2", "lego-builders-journey"]
BANDS = ["red", "orange", "yellow", "lime", "green", "emerald", "cyan", "azure", "blue", "violet", "magenta", "rose"]


def spread(xs):
    a = np.array(xs, float)
    return {"mean": float(a.mean()), "p10": float(np.percentile(a, 10)), "median": float(np.percentile(a, 50)), "p90": float(np.percentile(a, 90))}


def build():
    t1 = json.loads(T1.read_text())
    game = json.loads(GAME.read_text())
    refs = [r for r in t1["refs"] if r["id"] in SETS]
    assert [r["id"] for r in refs] == [r for r in SETS if r in [x["id"] for x in refs]] or len(refs) == len(SETS), "a reference set is missing"
    covers, sources = [], []
    for r in refs:
        for i, p in enumerate(r["pictures"]):
            if "colour" not in p:
                continue
            f = f"{r['id']}/{i}"
            covers.append({"file": f, "colour": p["colour"]})
            src = p["source"]
            sources.append({"file": f, "title": f"{r['name']}, store screenshot {src.get('id')} ({r['cite']})", "year": None, "commons": "", "store": {"appid": src.get("appid"), "id": src.get("id"), "file": src.get("file")}})
    cs = [c["colour"] for c in covers]
    out = dict(game)
    out["method"] = t1["method"]
    out["named"] = {"style": f"the built treatment's references: voxel and toy-block games ({', '.join(r['name'] for r in refs)})", "quote": "Maybe we should have the characters look like the visual voxel style (the owner, LN48)"}
    out["covers"] = {"what": f"{len(covers)} pictures of {len(refs)} voxel and toy-block games, whole, as T1 measured them (docs/yard/delve/research/references/references.json)", "crop": [0, 1, 0, 1], "sources": sources, "measures": covers}
    out["summary"] = {
        "n": len(cs),
        "bands": {b: spread([c["bands"][b] for c in cs]) for b in BANDS},
        "redOrange": spread([c["bands"]["red"] + c["bands"]["orange"] for c in cs]),
        "chroma": spread([c["chroma"] for c in cs]),
        "saturated": spread([c["saturated"] for c in cs]),
    }
    return out


def main():
    text = json.dumps(build(), indent=1) + "\n"
    if "--check" in sys.argv:
        ok = OUT.exists() and OUT.read_text() == text
        print("references.voxel.json is current" if ok else "references.voxel.json differs")
        return 0 if ok else 1
    OUT.write_text(text)
    d = json.loads(text)["summary"]
    print(f"{d['n']} pictures; chroma p10 {d['chroma']['p10']:.1f} p90 {d['chroma']['p90']:.1f}; saturated mean {d['saturated']['mean']:.2f}; red+orange mean {d['redOrange']['mean']:.3f}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
