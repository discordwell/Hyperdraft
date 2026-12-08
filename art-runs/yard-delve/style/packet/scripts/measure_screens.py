#!/usr/bin/env python3
"""Every composed screen and bare ground of the packet, measured beside the first game's accepted screens.

  python3 measure_screens.py                 measures ../screens/<strength>/*, writes ../measure/screens.json and
                                             ../measure/screens.md, and exits 1 when a screen is under a line
  python3 measure_screens.py --anchors DIR   measures the first game's accepted screens in DIR (its
                                             art-runs/yard-noir/review/b-quiet/img) and writes ../measure/anchors.json

The lines (LN16 (2) and (3), each read from anchors.json, which this script writes and nothing else):
  hues       a composed screen holds at least as many hues as the least of the first game's accepted screens
  busy       a composed fight's figure band is at most as busy as the busiest of them
  red+orange no screen is led by red plus orange (its lead band is neither)
  outline    a lit figure keeps its outline on its ground: at most 10% of its edge is lost (draft-1's measure)
The round-1 screens (style/draft-1/screens, style/synthesis/screens) are measured beside them for the record.
"""
import hashlib
import json
import sys
from pathlib import Path

import screen_measure as S

HERE = Path(__file__).resolve().parent
PKT = HERE.parent
STYLE = PKT.parent
SCR, MEAS = PKT / "screens", PKT / "measure"
sys.path.insert(0, str(STYLE / "draft-1" / "scripts"))
import measure_all  # noqa: E402  draft-1's outline measure, unchanged

ACCEPTED = ["screen_cleared.jpg", "screen_cleared_office.jpg", "screen_cleared_rooftop.jpg"]
OUTLINE_LOST = 0.10  # draft-1 read every lit figure at 2.2% or less; a tenth of the edge lost is a figure in trouble


def anchors(folder):
    rows = {}
    for f in ACCEPTED:
        p = Path(folder) / f
        rows[f] = {"sha256": hashlib.sha256(p.read_bytes()).hexdigest(), **S.screen(p)}
    hues = [r["hue"]["hues"] for r in rows.values()]
    busy = [r["busy_band"] for r in rows.values()]
    out = {
        "what": "the first game's accepted screens: B cleared's three composed fights, shown to the owner on 2026-12-03 and answered \"that's fine\" (art-runs/yard-noir/review/b-quiet/img; docs/yard/noir/style/packet-B.md)",
        "screens": rows,
        "line": {"hues_min": min(hues), "hues_mean": round(sum(hues) / len(hues), 2), "busy_max": max(busy)},
    }
    MEAS.mkdir(parents=True, exist_ok=True)
    (MEAS / "anchors.json").write_text(json.dumps(out, indent=1) + "\n")
    print(json.dumps(out["line"]))


def main():
    if sys.argv[1:2] == ["--anchors"]:
        anchors(sys.argv[2])
        return 0
    A = json.loads((MEAS / "anchors.json").read_text())
    line = A["line"]
    rows, faults = {}, []
    groups = [(st.name, sorted(st.glob("*.png"))) for st in sorted(SCR.iterdir()) if st.is_dir()]
    groups.append(("round 1", sorted((STYLE / "draft-1" / "screens").glob("*.1440x900.png")) + sorted((STYLE / "synthesis" / "screens").glob("fight_fell.rim.*.png"))))
    md = [f"Lines, from the first game's accepted screens (anchors.json): hues at least {line['hues_min']:.2f} (their least; their mean {line['hues_mean']:.2f}); "
          f"a composed fight's figure band at most {100 * line['busy_max']:.1f}% edges (their busiest).", ""]
    md.append("Accepted screens:")
    md.append(S.HEAD)
    for name, r in A["screens"].items():
        md.append(S.line(name, r))
    for group, paths in groups:
        md += ["", f"{group}:", S.HEAD.replace("| busy (figure band) |", "| busy (figure band) | outline lost |").replace("|---|---|---|---|---|---|---|---|---|", "|---|---|---|---|---|---|---|---|---|---|")]
        for p in paths:
            m = S.screen(p)
            key = f"{group}/{p.name}"
            mask = p.parent / "masks" / p.name
            if group != "round 1" and mask.exists():
                o = measure_all.outline(p, mask)
                m["outline"] = o
            am = p.parent / "masks" / p.name.replace(".", ".arrival.", 1)
            if group != "round 1" and am.exists():
                m["outline_arrival"] = measure_all.outline(p, am)
            rows[key] = m
            o = m.get("outline")
            lost = "" if not o else f"{100 * o['lost_share']:.1f}%" + (f" (arrival {100 * m['outline_arrival']['lost_share']:.1f}%)" if m.get("outline_arrival") else "")
            md.append(S.line(p.name, m)[:-1] + f" {lost} |")
            if group == "round 1":
                continue
            ground = p.name.startswith("ground_")
            if not ground and m["hue"]["hues"] < line["hues_min"]:
                faults.append(f"{key}: {m['hue']['hues']:.2f} hues, under the accepted screens' least {line['hues_min']:.2f}")
            if p.name.startswith("fight_") and m["busy_band"] > line["busy_max"]:
                faults.append(f"{key}: figure band {100 * m['busy_band']:.1f}% edges, over the accepted screens' {100 * line['busy_max']:.1f}%")
            if m["hue"]["lead"] in ("red", "orange"):
                faults.append(f"{key}: led by {m['hue']['lead']}")
            if o and o["lost_share"] > OUTLINE_LOST:
                faults.append(f"{key}: a figure loses {100 * o['lost_share']:.1f}% of its outline")
    md += ["", "Faults: " + ("none" if not faults else "")] + [f"- {f}" for f in faults]
    MEAS.mkdir(parents=True, exist_ok=True)
    (MEAS / "screens.json").write_text(json.dumps({"line": line, "rows": rows, "faults": faults}, indent=1) + "\n")
    (MEAS / "screens.md").write_text("\n".join(md) + "\n")
    print("\n".join(md))
    return 1 if faults else 0


if __name__ == "__main__":
    sys.exit(main())
