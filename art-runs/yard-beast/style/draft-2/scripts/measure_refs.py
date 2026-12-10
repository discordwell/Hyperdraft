"""Measure draft-2's pictures and screens with the art check's own measure.py, beside the research's references.

  python3 measure_refs.py      prints the tables, writes ../measure/tables.txt; exits 1 when a line of the brief fails

Groups: the cast (matted figures), the places (the drawn plates), the things (cards, keepsakes, panels, sheets) and
the composed screens. Beside them: direction B's six references (look.md: Content Warning, Cult of the Lamb, Cuphead,
the jail cells, the live traps, Balatro) and all 41, as the research measured them (references.json).

Lines (the brief's, and the T6 bands'): not led by orange or near-black; red plus orange at most the references';
cast chroma inside the references' p10 to p90.
"""
import importlib.util
import json
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent.parent
REPO = Path(__file__).resolve().parents[5]
_spec = importlib.util.spec_from_file_location("m", REPO / "yard/tools/art/check/measure.py")
M = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(M)
_sspec = importlib.util.spec_from_file_location("scr", REPO / "yard/tools/art/check/screen.py")
SCR = importlib.util.module_from_spec(_sspec)
_sspec.loader.exec_module(SCR)
REFS = json.loads((REPO / "docs/yard/beast/research/references/references.json").read_text())
CHROMA = json.loads((REPO / "yard/tools/art/check/references/beast.json").read_text())["summary"]["chroma"]
B = ["content-warning", "cult-of-the-lamb", "cuphead", "jail-cells", "live-traps", "balatro"]


def kind(name):
    if name.startswith("char."):
        return "figure"
    if name.startswith("bg."):
        return "plate"
    if name.startswith("sheet."):
        return "sheet"
    return "picture"


def group_of(p):
    if p.parent.name == "screens":
        return "screens"
    n = p.name
    if n.startswith("char."):
        return "cast"
    if n.startswith("bg."):
        return "places"
    return "things"


def read(paths):
    jobs = [{"path": str(p), "kind": "plate" if p.parent.name == "screens" else kind(p.stem)} for p in paths]
    return [M.measure(j) for j in jobs]


def summary(rows):
    bands = {b: float(np.mean([r["colour"]["bands"][b] for r in rows])) for b in M.BANDS}
    ro = bands["red"] + bands["orange"]
    dom = max(bands, key=bands.get)
    out = {
        "n": len(rows), "redOrange": ro, "black": float(np.mean([r["colour"]["black"] for r in rows])), "dominant": dom,
        "dominant_share": bands[dom], "chroma": float(np.mean([r["colour"]["chroma"] for r in rows])),
        "saturated": float(np.mean([r["colour"]["saturated"] for r in rows])), "bands": bands,
    }
    band = [r["edges"]["edge_share_band"] for r in rows if r.get("edges") and "edge_share_band" in r["edges"]]
    if band:
        out["band_max"] = max(band)
        out["band_mean"] = float(np.mean(band))
    return out


def refs_summary(ids):
    rs = [r for r in REFS["refs"] if r["id"] in ids] if ids else REFS["refs"]
    bands = {b: float(np.mean([r["mean"]["bands"][b] for r in rs])) for b in M.BANDS}
    dom = max(bands, key=bands.get)
    return {
        "n": len(rs), "redOrange": float(np.mean([r["mean"]["redOrange"] for r in rs])),
        "black": float(np.mean([r["mean"]["black"] for r in rs])), "dominant": dom, "dominant_share": bands[dom],
        "chroma": float(np.mean([r["mean"]["chroma"] for r in rs])), "saturated": float(np.mean([r["mean"]["saturated"] for r in rs])),
        "band_mean": float(np.mean([r["mean"]["edges"]["band"] for r in rs])), "bands": bands,
    }


def pct(x):
    return f"{100 * x:.1f}%"


def main():
    groups = {}
    files = sorted((HERE / "final").glob("*.png")) + sorted((HERE / "screens").glob("*.png"))
    rows = read(files)
    per = []
    for p, r in zip(files, rows):
        groups.setdefault(group_of(p), []).append(r)
        c = r["colour"]
        dom = max(M.BANDS, key=lambda b: c["bands"][b])
        per.append(f"{p.parent.name}/{p.name}: red+orange {pct(c['bands']['red'] + c['bands']['orange'])}, near-black {pct(c['black'])}, "
                   f"lead {dom} {pct(c['bands'][dom])}, chroma {c['chroma']:.1f}, strong {pct(c['saturated'])}"
                   + (f", figure band edges {pct(r['edges']['edge_share_band'])}" if r.get("edges") and "edge_share_band" in r["edges"] else ""))
    all41 = refs_summary(None)
    lines = ["| | pictures | red+orange | near-black | lead hue | chroma | strong colour | figure-band edges |", "|---|---|---|---|---|---|---|---|"]
    fails = []
    for g in ("cast", "places", "things", "screens"):
        if g not in groups:
            continue
        s = summary(groups[g])
        lines.append(f"| {g} | {s['n']} | {pct(s['redOrange'])} | {pct(s['black'])} | {s['dominant']} ({pct(s['dominant_share'])}) | {s['chroma']:.1f} | {pct(s['saturated'])} | "
                     + (f"{pct(s['band_mean'])} mean, {pct(s['band_max'])} most" if "band_max" in s else "") + " |")
        if s["dominant"] in ("orange", "red"):
            fails.append(f"{g} is led by {s['dominant']}")
        if s["black"] > 0.5:
            fails.append(f"{g} is led by near-black ({pct(s['black'])})")
        if s["redOrange"] > all41["redOrange"]:
            fails.append(f"{g}: red plus orange {pct(s['redOrange'])} over the references' {pct(all41['redOrange'])}")
        if g == "cast" and not (CHROMA["p10"] <= s["chroma"] <= CHROMA["p90"]):
            fails.append(f"cast chroma {s['chroma']:.1f} outside the references' {CHROMA['p10']:.1f} to {CHROMA['p90']:.1f}")
    for name, ids in (("Direction B's references (6)", B), ("All 41 references", None)):
        s = refs_summary(ids)
        lines.append(f"| {name} | {s['n']} refs | {pct(s['redOrange'])} | {pct(s['black'])} | {s['dominant']} ({pct(s['dominant_share'])}) | {s['chroma']:.1f} | {pct(s['saturated'])} | {pct(s['band_mean'])} mean |")
    # the composed screens read as the art check's screen.py reads them: hues held, figure band, each figure's outline
    scr = ["", "| Screen | hues held | lead | figure band (read at width) | figures | weakest outline: median, share under 10 |", "|---|---|---|---|---|---|"]
    for p in sorted((HERE / "screens").glob("*.png")):
        r = SCR.measure({"path": str(p), "mask": str(HERE / "screens" / "masks" / p.name), "line": 10})
        figs = r.get("figures", [])
        weak = min(figs, key=lambda f: f["median"]) if figs else None
        scr.append(f"| {p.name} | {r['hues']['held']} | {r['hues']['lead']} | {pct(r['edges']['edge_share_band'])} ({r['width']}) | {len(figs)} | "
                   + (f"{weak['median']}, {pct(weak['under'])} |" if weak else "none |"))
        for f in figs:
            if f["median"] < 10 or f["under"] > 0.5:
                fails.append(f"{p.name}: a figure at {f['box']} loses its outline (median {f['median']}, {pct(f['under'])} under 10)")
        if r["hues"]["lead"] in ("red", "orange"):
            fails.append(f"{p.name} is led by {r['hues']['lead']}")
    out = "\n".join(lines + scr + ["", "Each picture:"] + per + ["", "Lines failed: " + ("; ".join(fails) if fails else "none")])
    (HERE / "measure").mkdir(exist_ok=True)
    (HERE / "measure" / "tables.txt").write_text(out + "\n")
    print(out)
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
