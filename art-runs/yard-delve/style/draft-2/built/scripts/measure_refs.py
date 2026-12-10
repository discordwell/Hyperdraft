#!/usr/bin/env python3
"""The diorama's measures beside its own references (T6 r4, draft-2).

Reads every rendered picture (../raw) and composed screen (../screens) with the art check's own measure
(yard/tools/art/check/measure.py, imported, unchanged) and prints, beside the research's measured references
(docs/yard/delve/research/references/references.json, the same measure):

  red plus orange, near-black, the dominant hue band, chroma, the share of strong colour

for the treatment's references (direction A's dioramas, and the brighter voxel games) and for the founder's own games
as a control: a treatment should sit with its references and away from the founder. `nearest` is the reference game
whose mean band profile is closest (L1 over the 12 hue bands' shares, each profile normalised): colour only, a hint and
not a verdict. Writes ../measure/measures.json and ../measure/tables.txt.
"""
import json
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
BUILT = HERE.parent
REPO = HERE.parents[5]
sys.path.insert(0, str(REPO / "yard/tools/art/check"))
import measure as M  # noqa: E402

REFS = json.loads((REPO / "docs/yard/delve/research/references/references.json").read_text())
GROUPS = {
    "dioramas (direction A)": ["lego-builders-journey", "townscaper", "dorfromantik", "islanders", "tiny-glade", "tilt-shift"],
    "bright voxel games": ["cube-world", "trove", "dragon-quest-builders-2", "veloren", "hytale", "vintage-story"],
    "the founder (control)": ["minecraft", "minecraft-dungeons", "minecraft-legends"],
}


def read(path):
    im, alpha = M.open_image(path)
    return M.colour(M.colour_pixels(im, alpha, (0, 1, 0, 1), False))


def row(c):
    b = c["bands"]
    return {"redOrange": round(b["red"] + b["orange"], 4), "black": c["black"], "top": c["top_band"], "chroma": c["chroma"],
            "saturated": c["saturated"], "bands": b}


def profile(bands):
    v = np.array([bands[k] for k in M.BANDS], float)
    return v / max(v.sum(), 1e-9)


def ref_rows():
    out = {}
    for r in REFS["refs"]:
        cs = [p["colour"] for p in r["pictures"] if "colour" in p]
        if not cs:
            continue
        bands = {k: float(np.mean([c["bands"][k] for c in cs])) for k in M.BANDS}
        out[r["id"]] = {"redOrange": round(bands["red"] + bands["orange"], 4), "black": round(float(np.mean([c["black"] for c in cs])), 4),
                        "top": max(bands, key=bands.get), "chroma": round(float(np.mean([c["chroma"] for c in cs])), 2),
                        "saturated": round(float(np.mean([c["saturated"] for c in cs])), 4), "bands": bands}
    return out


def main():
    refs = ref_rows()
    mine = {}
    for f in sorted((BUILT / "raw").glob("*.png")):
        mine[f"raw/{f.stem}"] = row(read(f))
    for f in sorted((BUILT / "screens").glob("*.png")):
        mine[f"screens/{f.stem}"] = row(read(f))
    groups = {
        "the cast": [k for k in mine if k.startswith("raw/char.")],
        "places": [k for k in mine if k.startswith("raw/bg.")],
        "cards, relics, panels": [k for k in mine if k.split("/")[1].split(".")[0] in ("card", "relic", "panel")],
        "composed screens": [k for k in mine if k.startswith("screens/")],
    }

    def mean(keys, src):
        bands = {b: float(np.mean([src[k]["bands"][b] for k in keys])) for b in M.BANDS}
        return {"n": len(keys), "redOrange": round(bands["red"] + bands["orange"], 4), "black": round(float(np.mean([src[k]["black"] for k in keys])), 4),
                "top": max(bands, key=bands.get), "chroma": round(float(np.mean([src[k]["chroma"] for k in keys])), 2),
                "saturated": round(float(np.mean([src[k]["saturated"] for k in keys])), 4), "bands": bands}

    def nearest(bands):
        p = profile(bands)
        d = {g: float(np.abs(profile(refs[g]["bands"]) - p).sum()) for g in refs}
        g = min(d, key=d.get)
        return g, round(d[g], 3)

    lines = ["Measured by yard/tools/art/check/measure.py; references from docs/yard/delve/research/references/references.json.",
             "", f"{'':34} {'n':>3} {'red+orange':>11} {'near-black':>11} {'lead hue':>9} {'chroma':>7} {'strong':>7}  nearest reference (L1)"]
    out = {"mine": mine, "groups": {}, "references": {}}
    for name, keys in groups.items():
        m = mean(keys, mine)
        near = nearest(m["bands"])
        out["groups"][name] = {**m, "nearest": near}
        lines.append(f"{name:34} {m['n']:>3} {m['redOrange']:>11.1%} {m['black']:>11.1%} {m['top']:>9} {m['chroma']:>7.1f} {m['saturated']:>7.1%}  {near[0]} ({near[1]})")
    lines.append("")
    for name, ids in GROUPS.items():
        keys = [i for i in ids if i in refs]
        m = mean(keys, refs)
        out["references"][name] = {**m, "games": keys}
        lines.append(f"{name:34} {m['n']:>3} {m['redOrange']:>11.1%} {m['black']:>11.1%} {m['top']:>9} {m['chroma']:>7.1f} {m['saturated']:>7.1%}  ({', '.join(keys)})")
    lines += ["", "Each picture and screen:", f"{'':34} {'red+orange':>11} {'near-black':>11} {'lead hue':>9} {'chroma':>7} {'strong':>7}  nearest"]
    for k, v in mine.items():
        near = nearest(v["bands"])
        lines.append(f"{k:34} {v['redOrange']:>11.1%} {v['black']:>11.1%} {v['top']:>9} {v['chroma']:>7.1f} {v['saturated']:>7.1%}  {near[0]}")
    (BUILT / "measure").mkdir(exist_ok=True)
    (BUILT / "measure" / "measures.json").write_text(json.dumps(out, indent=1) + "\n")
    (BUILT / "measure" / "tables.txt").write_text("\n".join(lines) + "\n")
    print("\n".join(lines[:12]))


if __name__ == "__main__":
    main()
