#!/usr/bin/env python3
"""Draft-1's measures, with the art check's own measure (yard/tools/art/check/measure.py), beside the references.

  python3 measure_all.py matte     mattes every raw figure and relic into ../sprites (codex_image.py matte)
  python3 measure_all.py           measures everything, writes ../measure/measures.json and prints the tables

What it reads: every picture (sheets, figures, relics, cards, intro, panel), every composed screen and each place's
ground alone. What it prints, per picture and per set: red plus orange (with the orange split into brown, tan and vivid,
measure_refs.py's split), near-black, dominant hue, chroma, strong colour, edge share (a figure's inside its
silhouette, a picture's at 300 px, a screen's and a ground's in the figure band), beside the references
(docs/yard/delve/research/references/references.json: all 43, and direction B's four) and the first game's anchors
(the accepted plates' figure-band edge, the two discarded palettes). It also reads each figure's outline on its ground
in every fight screen, and the likeness of Wren's and Stowe's faces across their pictures.
"""
import importlib.util
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent.parent
G = HERE.parents[3]
MEASURE = G / "yard/tools/art/check/measure.py"
CODEX = G / "yard/tools/art/codex_image.py"
REFS = G / "docs/yard/delve/research/references/references.json"
FOUR = G / "yard/tools/art/check/references/four-dollars.json"
RAW, SPR, SCR, OUT = HERE / "raw", HERE / "sprites", HERE / "screens", HERE / "measure"

FIGURES = ("wren", "stowe", "stone", "eel", "hungry", "keld")
BANDS = ["red", "orange", "yellow", "lime", "green", "emerald", "cyan", "azure", "blue", "violet", "magenta", "rose"]

spec = importlib.util.spec_from_file_location("yard_art_measure", MEASURE)
M = importlib.util.module_from_spec(spec)
spec.loader.exec_module(M)


def figure_files():
    return sorted(p for p in RAW.glob("*.png") if p.stem.split(".")[0] in FIGURES or p.stem.startswith("relic."))


def do_matte():
    SPR.mkdir(exist_ok=True)
    rows = []
    for p in figure_files():
        out = SPR / p.name
        r = subprocess.run([sys.executable, str(CODEX), "matte", str(p), str(out)], capture_output=True, text=True)
        rep = json.loads(r.stdout) if r.returncode == 0 else {"src": str(p), "error": r.stderr[-300:]}
        for k in ("src", "dst"):  # paths relative to the draft's folder: no local account in what is kept
            if k in rep:
                rep[k] = str(Path(rep[k]).resolve().relative_to(HERE))
        rows.append(rep)
        print(p.name, {k: rep.get(k) for k in ("alpha", "components", "fringe_px", "background_share", "error")})
    (OUT / "matte.json").write_text(json.dumps(rows, indent=1) + "\n")


def orange_split(path):
    im, alpha = M.open_image(path)
    px = M.colour_pixels(im, alpha, (0, 1, 0, 1), False)
    L = M.lab(px)
    C = np.hypot(L[:, 1], L[:, 2])
    l = L[:, 0]
    sat = (C >= 20) & (l >= 20) & ~((l > 88) & (C < 15))
    orange = sat & (M.band_of(M.hsv_hue(px)) == 1)
    n = max(1, len(px))
    return {"brown": round(float((orange & (l < 45)).sum()) / n, 4), "tan": round(float((orange & (l >= 45) & (C < 35)).sum()) / n, 4),
            "vivid": round(float((orange & (l >= 45) & (C >= 35)).sum()) / n, 4)}


def jobs():
    js = []
    for p in sorted(RAW.glob("sheet.*.png")):
        js.append({"path": str(p), "kind": "sheet", "set": "cast", "name": p.stem})
    for p in sorted(SPR.glob("*.png")):
        if p.stem.startswith("relic."):
            js.append({"path": str(p), "kind": "picture", "set": "relic", "name": p.stem})
        else:
            js.append({"path": str(p), "kind": "figure", "set": "cast", "name": p.stem})
    for p in sorted(RAW.glob("*.png")):
        if p.stem.split(".")[0] in ("card", "intro", "panel"):
            js.append({"path": str(p), "kind": "picture", "set": p.stem.split(".")[0], "name": p.stem})
    for p in sorted(SCR.glob("*.png")):
        js.append({"path": str(p), "kind": "plate", "set": "ground" if p.stem.startswith("ground_") else "screen", "name": p.name})
    return js


def outline(screen, mask_path):
    """How a figure's edge stands off its ground. For every ground pixel 3 to 7 px outside the silhouette, the nearest
    pixel of the figure's keyline ring (0 to 3 px inside) and of its body ring (5 to 10 px inside); the outline is lost
    where both differ from the ground by less than dE 10 (CIELAB 1976)."""
    im = np.asarray(Image.open(screen).convert("RGB")).astype(float)
    m = np.asarray(Image.open(mask_path)) > 127
    if not m.any():
        return None
    key = m & ~ndimage.binary_erosion(m, iterations=3)
    body = ndimage.binary_erosion(m, iterations=5) & ~ndimage.binary_erosion(m, iterations=10)
    outer = ndimage.binary_dilation(m, iterations=7) & ~ndimage.binary_dilation(m, iterations=3)
    oy, ox = np.nonzero(outer)
    g = M.lab(im[oy, ox])
    out = {"ground_L": round(float(np.median(g[:, 0])), 1)}
    dEs = []
    for name, ring in (("key", key), ("body", body)):
        _, idx = ndimage.distance_transform_edt(~ring, return_indices=True)
        f = M.lab(im[idx[0][oy, ox], idx[1][oy, ox]])
        dE = np.sqrt(((f - g) ** 2).sum(-1))
        dEs.append(dE)
        out[f"{name}_L"] = round(float(np.median(f[:, 0])), 1)
        out[f"dE_{name}"] = round(float(np.median(dE)), 1)
    out["lost_share"] = round(float((np.maximum(*dEs) < 10).mean()), 4)
    return out


def likeness():
    items = []
    for who in ("wren", "stowe"):
        if (RAW / f"sheet.{who}.png").exists():
            items.append({"id": f"{who}.sheet", "path": str(RAW / f"sheet.{who}.png")})
        for p in sorted(SPR.glob(f"{who}.*.png")):
            items.append({"id": p.stem, "path": str(p), "head": True})
    return M.likeness(items) if len(items) > 1 else None


def pct(x):
    return f"{100 * x:.1f}%"


def main():
    OUT.mkdir(exist_ok=True)
    if sys.argv[1:] == ["matte"]:
        do_matte()
        return 0
    js = jobs()
    rows = []
    for j in js:
        r = M.measure({"path": j["path"], "kind": j["kind"]})
        r.update(set=j["set"], name=j["name"], orange=orange_split(j["path"]), path=str(Path(j["path"]).relative_to(HERE)))
        rows.append(r)
    for r in rows:
        if r["set"] == "screen" and r["name"].startswith("fight_") or r["name"].startswith("home."):
            mp = SCR / "masks" / r["name"]
            if mp.exists():
                r["outline"] = outline(HERE / r["path"], mp)
    refs = json.loads(REFS.read_text())
    four = json.loads(FOUR.read_text())
    bref = [x for x in refs["refs"] if "B" in x["directions"]]

    def setmean(rs):
        cs = [r["colour"] for r in rs]
        bands = {b: float(np.mean([c["bands"][b] for c in cs])) for b in BANDS}
        return {"n": len(cs), "redOrange": bands["red"] + bands["orange"], "black": float(np.mean([c["black"] for c in cs])),
                "chroma": float(np.mean([c["chroma"] for c in cs])), "saturated": float(np.mean([c["saturated"] for c in cs])),
                "dominant": max(bands, key=bands.get), "bands": bands,
                "orange": {k: float(np.mean([r["orange"][k] for r in rs])) for k in ("brown", "tan", "vivid")}}

    sets = {}
    for name in ("cast", "relic", "card", "intro", "panel", "ground", "screen"):
        rs = [r for r in rows if r["set"] == name]
        if rs:
            sets[name] = setmean(rs)
    sets["all pictures"] = setmean([r for r in rows if r["set"] not in ("ground", "screen")])
    summary = {
        "refs_all": {"n": refs["summary"]["n"], "redOrange": refs["summary"]["redOrange"]["mean"], "chroma_p10": refs["summary"]["chroma"]["p10"],
                     "chroma_p90": refs["summary"]["chroma"]["p90"], "chroma": refs["summary"]["chroma"]["mean"], "black": refs["summary"]["black"]["mean"],
                     "saturated": refs["summary"]["saturated"]["mean"], "edgeBand": refs["summary"]["edgeBand"]["mean"],
                     "edgeBand_p10": refs["summary"]["edgeBand"]["p10"], "edgeBand_p90": refs["summary"]["edgeBand"]["p90"]},
        "refs_B": {"n": len(bref), "ids": [x["id"] for x in bref],
                   "redOrange": float(np.mean([x["mean"]["redOrange"] for x in bref])), "chroma": float(np.mean([x["mean"]["chroma"] for x in bref])),
                   "black": float(np.mean([x["mean"]["black"] for x in bref])), "saturated": float(np.mean([x["mean"]["saturated"] for x in bref])),
                   "edgeBand": float(np.mean([x["mean"]["edges"]["band"] for x in bref])),
                   "dominant": [x["mean"]["dominant"] for x in bref]},
        "four_dollars": {"accepted_edgeBandMax": four["accepted"]["edgeBandMax"], "discarded": four["discarded"], "picked": four["picked"]},
    }
    lk = likeness()
    (OUT / "measures.json").write_text(json.dumps({"rows": rows, "sets": sets, "summary": summary, "likeness": lk}, indent=1) + "\n")
    # the tables
    print("| picture | set | red+orange (brown/tan/vivid) | near-black | dominant | chroma | strong colour | edges |")
    print("|---|---|---|---|---|---|---|---|")
    for r in rows:
        c, o = r["colour"], r["orange"]
        e = r.get("edges") or {}
        edge = e.get("edge_share_band", e.get("edge_share"))
        print(f"| {r['name']} | {r['set']} | {pct(c['bands']['red'] + c['bands']['orange'])} ({pct(o['brown'])}/{pct(o['tan'])}/{pct(o['vivid'])}) | "
              f"{pct(c['black'])} | {c['top_band']} {pct(c['top_band_share'])} | {c['chroma']:.1f} | {pct(c['saturated'])} | {'' if edge is None else pct(edge)} |")
    print()
    print("| set | n | red+orange | brown/tan/vivid | near-black | dominant | chroma | strong colour |")
    print("|---|---|---|---|---|---|---|---|")
    for k, v in sets.items():
        print(f"| {k} | {v['n']} | {pct(v['redOrange'])} | {pct(v['orange']['brown'])}/{pct(v['orange']['tan'])}/{pct(v['orange']['vivid'])} | {pct(v['black'])} | {v['dominant']} | {v['chroma']:.1f} | {pct(v['saturated'])} |")
    print()
    print(json.dumps(summary["refs_all"]), json.dumps({k: v for k, v in summary["refs_B"].items()}))
    print()
    for r in rows:
        if r.get("outline"):
            print("outline", r["name"], r["outline"])
    if lk:
        print("likeness faces:", {k: (v is not None) for k, v in lk["faces"].items()})
        for a, b, v in lk["pairs"]:
            print(f"  {a} ~ {b}: {v}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
