"""Measure draft-2's pictures and screens with the art check's own measure, beside the treatment's references.

  python3 measure_all.py      writes ../measure/measures.json and prints the tables the style document carries

Every number comes from yard/tools/art/check/measure.py (measure and likeness), run on this draft's files, except the
outline reading, which is this script's own: for each figure stood on a composed screen, the CIELAB difference (CIE76)
between the figure's colour just inside its edge and the ground's just outside it, along the whole edge.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
LANE = Path(__file__).resolve().parents[5]
MEASURE = LANE / "yard/tools/art/check/measure.py"
REFS = LANE / "docs/yard/delve/research/references/references.json"
FOUR = LANE / "yard/tools/art/check/references/four-dollars.json"
sys.path.insert(0, str(MEASURE.parent))
from measure import lab  # noqa: E402  the check's own sRGB-to-CIELAB


def rel(p):
    """A path from the lane's root: the files this writes carry no machine's own folders."""
    return str(Path(p).resolve().relative_to(LANE))


def jobs():
    out = []
    for p in sorted((ROOT / "raw").glob("sheet.*.png")):
        out.append({"path": str(p), "kind": "sheet", "group": "cast, as made"})
    for p in sorted((ROOT / "sprites").glob("char.*.png")):
        out.append({"path": str(p), "kind": "figure", "group": "cast, as made"})
    for p in sorted((ROOT / "finals").glob("sheet.*.png")):
        out.append({"path": str(p), "kind": "sheet", "group": "cast, graded"})
    for p in sorted((ROOT / "finals").glob("char.*.png")):
        out.append({"path": str(p), "kind": "figure", "group": "cast, graded"})
    for p in sorted((ROOT / "raw").glob("trial.*.png")):
        out.append({"path": str(p), "kind": "figure", "group": "vivid trial"})
    for p in sorted((ROOT / "sprites").glob("relic.*.png")):
        out.append({"path": str(p), "kind": "figure", "group": "relic"})
    for p in sorted((ROOT / "raw").glob("card.*.png")):
        if p.stem == "card.colour":
            continue  # the first try, refused (scripts/jobs.py says why); card.colour.r2 is the picture
        out.append({"path": str(p), "kind": "picture", "group": "card"})
    for p in sorted((ROOT / "raw").glob("panel.*.png")):
        out.append({"path": str(p), "kind": "picture", "group": "panel"})
    for p in sorted((ROOT / "screens").glob("*.png")):
        out.append({"path": str(p), "kind": "plate", "group": "plate" if p.name.startswith("plate.") else "screen"})
    return out


def run_measure(js):
    f = ROOT / "measure/jobs.json"
    f.write_text(json.dumps([{"path": rel(j["path"]), "kind": j["kind"]} for j in js], indent=1))
    r = subprocess.run([sys.executable, str(MEASURE), "measure", str(f), "-j", "2"], capture_output=True, text=True,
                       check=True, cwd=LANE)
    rows = [json.loads(line) for line in r.stdout.splitlines() if line.strip()]
    for j, row in zip(js, rows):
        row["group"] = j["group"]
        row["name"] = Path(j["path"]).stem + (" (graded)" if "/finals/" in j["path"] else "")
    return rows


def run_likeness():
    faces = []
    for name, path, head in [
        ("wren.sheet", "raw/sheet.wren.png", False), ("wren.idle", "sprites/char.wren.idle.png", True),
        ("wren.attack", "sprites/char.wren.attack.png", True), ("wren.hit", "sprites/char.wren.hit.png", True),
        ("wren.card.lampstone", "raw/card.lampstone.png", False), ("wren.card.colour", "raw/card.colour.r2.png", False),
        ("wren.panel.well", "raw/panel.intro.well.png", False),
        ("stowe.sheet", "raw/sheet.stowe.png", False), ("stowe.idle", "sprites/char.stowe.idle.png", True),
        ("stowe.panel.call", "raw/panel.call.stowe.png", False),
        ("keld.idle", "sprites/char.keld.idle.png", True),
    ]:
        faces.append({"id": name, "path": rel(ROOT / path), "head": head})
    f = ROOT / "measure/faces.json"
    f.write_text(json.dumps(faces, indent=1))
    r = subprocess.run([sys.executable, str(MEASURE), "likeness", str(f)], capture_output=True, text=True, check=True,
                       cwd=LANE)
    return json.loads(r.stdout)


def outline(screen, boxes):
    """For each figure on a screen: the median CIE76 difference across its edge, and the share of its edge under 10."""
    im = np.asarray(Image.open(screen).convert("RGB")).astype(float)
    L = lab(im)
    res = []
    for b in boxes:
        src = ROOT / "finals" / f"{b['name']}.png"
        spr = Image.open(src if src.exists() else ROOT / "sprites" / f"{b['name']}.png").convert("RGBA")
        spr = spr.crop(spr.getchannel("A").getbbox())
        x0, y0, x1, y1 = b["box"]
        if b["name"] == "char.keld.idle":
            spr = spr.transpose(Image.FLIP_LEFT_RIGHT)
        a = np.asarray(spr.resize((max(1, x1 - x0), max(1, y1 - y0)), Image.LANCZOS).getchannel("A")) > 127
        mask = np.zeros(im.shape[:2], bool)
        H, W = mask.shape
        ys, xs = slice(max(0, y0), min(H, y1)), slice(max(0, x0), min(W, x1))
        mask[ys, xs] = a[ys.start - y0:ys.stop - y0, xs.start - x0:xs.stop - x0]
        inside = mask & ~ndimage.binary_erosion(mask, iterations=4)
        outside = ndimage.binary_dilation(mask, iterations=4) & ~mask
        edge = mask & ~ndimage.binary_erosion(mask, iterations=1)

        def local(sel):
            w = ndimage.uniform_filter(sel.astype(float), 9)
            return np.stack([ndimage.uniform_filter(L[..., c] * sel, 9) for c in range(3)], -1) / np.maximum(w, 1e-6)[..., None]

        d = np.linalg.norm(local(inside) - local(outside), axis=-1)[edge]
        res.append({"name": b["name"], "dim": b.get("dim", False), "median_dE": round(float(np.median(d)), 1),
                    "under10": round(float((d < 10).mean()), 3)})
    return res


def agg(rows):
    bands = {k: float(np.mean([r["colour"]["bands"][k] for r in rows])) for k in rows[0]["colour"]["bands"]}
    top = max(bands, key=bands.get)
    eb = [r["edges"]["edge_share_band"] for r in rows if "edges" in r and "edge_share_band" in r["edges"]]
    return {
        "n": len(rows), "redOrange": bands["red"] + bands["orange"], "black": float(np.mean([r["colour"]["black"] for r in rows])),
        "chroma": float(np.mean([r["colour"]["chroma"] for r in rows])),
        "saturated": float(np.mean([r["colour"]["saturated"] for r in rows])), "top": top, "top_share": bands[top],
        "cyan_azure": bands["cyan"] + bands["azure"], "edgeBand": float(np.mean(eb)) if eb else None,
        "edgeBandMax": float(max(eb)) if eb else None, "bands": bands,
    }


def refs_a():
    d = json.loads(REFS.read_text())
    sets = [r for r in d["refs"] if "A" in r["directions"]]
    pics = [p for r in sets for p in r["pictures"]]
    bands = {k: float(np.mean([p["colour"]["bands"][k] for p in pics])) for k in pics[0]["colour"]["bands"]}
    top = max(bands, key=bands.get)
    ch = [p["colour"]["chroma"] for p in pics]
    return {
        "sets": [{"id": r["id"], "redOrange": r["mean"]["redOrange"], "black": r["mean"]["black"],
                  "chroma": r["mean"]["chroma"], "dominant": r["mean"]["dominant"], "edgeBand": r["mean"]["edges"]["band"]}
                 for r in sets],
        "n": len(pics), "redOrange": bands["red"] + bands["orange"], "black": float(np.mean([p["colour"]["black"] for p in pics])),
        "chroma": float(np.mean(ch)), "chroma_p10": float(np.percentile(ch, 10)), "chroma_p90": float(np.percentile(ch, 90)),
        "saturated": float(np.mean([p["colour"]["saturated"] for p in pics])), "top": top, "top_share": bands[top],
        "cyan_azure": bands["cyan"] + bands["azure"],
        "edgeBand": float(np.mean([p["edges"]["band"] for p in pics])), "all43": d["summary"],
    }


def pct(x):
    return f"{x * 100:.1f}%"


def main():
    (ROOT / "measure").mkdir(exist_ok=True)
    rows = run_measure(jobs())
    likeness = run_likeness()
    placements = json.loads((ROOT / "screens/placements.json").read_text())
    outlines = {k: outline(ROOT / "screens" / f"{k}.png", v) for k, v in placements.items()}
    groups = {g: [r for r in rows if r["group"] == g] for g in ("cast, as made", "cast, graded", "vivid trial", "relic", "card", "panel", "screen", "plate")}
    summary = {g: agg(v) for g, v in groups.items() if v}
    ra = refs_a()
    four = json.loads(FOUR.read_text())
    out = {"rows": rows, "summary": summary, "refsA": ra, "likeness": likeness, "outlines": outlines,
           "firstGame": {"discarded": four["discarded"], "picked": four["picked"],
                         "acceptedEdgeBandMax": four["accepted"]["edgeBandMax"]}}
    (ROOT / "measure/measures.json").write_text(json.dumps(out, indent=1) + "\n")

    print("| Set | n | red + orange | near-black | dominant hue | cyan + azure | chroma | strong colour | edge share, figure band |")
    print("|---|---|---|---|---|---|---|---|---|")
    for g, s in summary.items():
        eb = pct(s["edgeBand"]) if s["edgeBand"] is not None else "—"
        print(f"| {g} | {s['n']} | {pct(s['redOrange'])} | {pct(s['black'])} | {s['top']} {pct(s['top_share'])} | "
              f"{pct(s['cyan_azure'])} | {s['chroma']:.1f} | {pct(s['saturated'])} | {eb} |")
    print(f"| direction A's references | {ra['n']} | {pct(ra['redOrange'])} | {pct(ra['black'])} | {ra['top']} "
          f"{pct(ra['top_share'])} | {pct(ra['cyan_azure'])} | {ra['chroma']:.1f} (p10 {ra['chroma_p10']:.1f}, p90 "
          f"{ra['chroma_p90']:.1f}) | {pct(ra['saturated'])} | {pct(ra['edgeBand'])} |")
    a43 = ra["all43"]
    print(f"| all 43 reference sets | {a43['n']} | {pct(a43['redOrange']['mean'])} | {pct(a43['black']['mean'])} | — | — | "
          f"{a43['chroma']['mean']:.1f} (p10 {a43['chroma']['p10']:.1f}, p90 {a43['chroma']['p90']:.1f}) | "
          f"{pct(a43['saturated']['mean'])} | {pct(a43['edgeBand']['mean'])} |")
    print()
    print("| Reference set | red + orange | near-black | dominant | chroma | edge share, figure band |")
    print("|---|---|---|---|---|---|")
    for s in ra["sets"]:
        print(f"| {s['id']} | {pct(s['redOrange'])} | {pct(s['black'])} | {s['dominant']} | {s['chroma']:.1f} | {pct(s['edgeBand'])} |")
    print()
    print("| Picture | kind | red + orange | near-black | dominant | chroma | strong colour | edges |")
    print("|---|---|---|---|---|---|---|---|")
    for r in rows:
        c = r["colour"]
        e = r.get("edges", {})
        ev = e.get("edge_share_band", e.get("edge_share"))
        print(f"| {r['name']} | {r['group']} | {pct(c['bands']['red'] + c['bands']['orange'])} | {pct(c['black'])} | "
              f"{c['top_band']} {pct(c['top_band_share'])} | {c['chroma']:.1f} | {pct(c['saturated'])} | "
              f"{pct(ev) if ev is not None else '—'} |")
    print()
    print("| Screen | figure | median ΔE across its edge | share of edge under ΔE 10 |")
    print("|---|---|---|---|")
    for k, v in outlines.items():
        for o in v:
            print(f"| {k} | {o['name']}{' (at the light’s edge)' if o['dim'] else ''} | {o['median_dE']} | {pct(o['under10'])} |")
    # The draft's own lines (LN15): not led by orange or near-black; figures keep their outline on their ground;
    # the cast's chroma inside its references' spread. Each is read on what the screens use (the graded cast).
    cast = summary["cast, graded"]
    worst = min((o for v in outlines.values() for o in v), key=lambda o: o["median_dE"])
    verdict = [
        ("not led by orange", all(s["top"] not in ("red", "orange") for s in summary.values()), "every set's dominant hue"),
        ("red plus orange at most the references'", cast["redOrange"] <= ra["redOrange"],
         f"cast {pct(cast['redOrange'])} against {pct(ra['redOrange'])}"),
        ("not led by near-black", all(s["black"] < .25 for s in summary.values()),
         f"most near-black of any set {pct(max(s['black'] for s in summary.values()))}"),
        ("cast chroma inside the references' spread", ra["chroma_p10"] <= cast["chroma"] <= ra["chroma_p90"],
         f"{cast['chroma']:.1f} against {ra['chroma_p10']:.1f} to {ra['chroma_p90']:.1f}"),
        ("every figure keeps its outline (median edge dE at least 12)", worst["median_dE"] >= 12,
         f"lowest {worst['median_dE']} ({worst['name']})"),
        ("every plate's figure band no busier than the first game's accepted screens",
         summary["plate"]["edgeBandMax"] <= four["accepted"]["edgeBandMax"],
         f"busiest plate {pct(summary['plate']['edgeBandMax'])} against {pct(four['accepted']['edgeBandMax'])}"),
    ]
    print()
    for line, ok, why in verdict:
        print(f"- {line}: {'pass' if ok else 'FAIL'} ({why})")
    out["verdict"] = [{"line": l, "pass": ok, "why": w} for l, ok, w in verdict]
    (ROOT / "measure/measures.json").write_text(json.dumps(out, indent=1) + "\n")
    print()
    print("faces found:", {k: v is not None for k, v in likeness["faces"].items()})
    for a, b, s in likeness["pairs"]:
        print(f"| {a} | {b} | {s:.3f} |")
    return 0 if all(ok for _, ok, _ in verdict) else 1


if __name__ == "__main__":
    sys.exit(main())
