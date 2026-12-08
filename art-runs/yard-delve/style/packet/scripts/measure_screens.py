#!/usr/bin/env python3
"""Every composed screen and bare ground of the packet, measured beside the first game's accepted screens.

  python3 measure_screens.py                 measures ../screens/<strength>/*, writes ../measure/screens.json and
                                             ../measure/screens.md, and exits 1 when a screen is under a line
  python3 measure_screens.py --anchors DIR   measures the first game's accepted screens in DIR (its
                                             art-runs/yard-noir/review/b-quiet/img) and writes ../measure/anchors.json

The lines (LN16 (2) and (3), each read from anchors.json, which this script writes and nothing else):
  hues       a composed screen holds at least as many hues as the least of the first game's accepted screens, and a
             fight holds them with the placeholder row of cards left out too (round 2's referee, F4)
  busy       a composed fight's figure band is at most as busy as the busiest of them, read at the same width: the
             measure scales every screen up to 1920 x 1080, which fattens its edges, so the accepted screens (1920
             wide) are also read resized to 1440 and to 1024 wide, and a screen is held to the reading at its own
             width. Each fight is also composed at 1920 x 1200, the measure's own width, and held to the accepted
             screens as they are.
  red+orange no screen is led by red plus orange (its lead band is neither)
  outline    a lit figure keeps its outline on its ground: at most 10% of its edge is lost (draft-1's measure)
The round-1 screens (style/draft-1/screens, style/synthesis/screens) are measured beside them for the record.
"""
import hashlib
import json
import sys
import tempfile
from pathlib import Path

from PIL import Image

import screen_measure as S

HERE = Path(__file__).resolve().parent
PKT = HERE.parent
STYLE = PKT.parent
SCR, MEAS = PKT / "screens", PKT / "measure"
sys.path.insert(0, str(STYLE / "draft-1" / "scripts"))
import measure_all  # noqa: E402  draft-1's outline measure, unchanged

ACCEPTED = ["screen_cleared.jpg", "screen_cleared_office.jpg", "screen_cleared_rooftop.jpg"]
OUTLINE_LOST = 0.10  # draft-1 read every lit figure at 2.2% or less; a tenth of the edge lost is a figure in trouble
WIDTHS = (1920, 1440, 1024)  # the accepted screens' own width, and the two the composed screens are built at
OWN = (1920, 1200)  # a fight composed at the measure's own width: the cover crop takes rows and scales nothing
FIGHTS = {"fight_fell": 1, "fight_salt": 2, "fight_noon": 3}


def composed(tmp, name, W, H, strength, row=True):
    """A fight composed for a measure alone (the row left out, or the measure's own width): written to tmp, not kept."""
    import kit
    import screens
    kit.set_strength(strength)
    screens.CAST["strength"] = strength
    pl, _ = screens.fight(FIGHTS[name], W, H, strength, row=row)
    path = Path(tmp) / f"{strength}.{name}.{W}x{H}.{'row' if row else 'norow'}.png"
    pl.done().save(path)
    kit.set_strength("picked")
    screens.CAST["strength"] = "picked"
    return path


def anchors(folder):
    rows = {}
    with tempfile.TemporaryDirectory() as tmp:
        for f in ACCEPTED:
            p = Path(folder) / f
            rows[f] = {"sha256": hashlib.sha256(p.read_bytes()).hexdigest(), **S.screen(p)}
            im = Image.open(p).convert("RGB")
            rows[f]["size"] = list(im.size)
            rows[f]["busy_band_at"] = {str(im.width): rows[f]["busy_band"]}
            for w in WIDTHS:  # the same screen as a player with a narrower window sees it, read by the same measure
                if w == im.width:
                    continue
                q = Path(tmp) / f"{w}.{Path(f).stem}.png"
                im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(q)
                rows[f]["busy_band_at"][str(w)] = S.screen(q)["busy_band"]
    hues = [r["hue"]["hues"] for r in rows.values()]
    busy = [r["busy_band"] for r in rows.values()]
    out = {
        "what": "the first game's accepted screens: B cleared's three composed fights, shown to the owner on 2026-12-03 and answered \"that's fine\" (art-runs/yard-noir/review/b-quiet/img; docs/yard/noir/style/packet-B.md)",
        "screens": rows,
        "line": {"hues_min": min(hues), "hues_mean": round(sum(hues) / len(hues), 2), "busy_max": max(busy),
                 "busy_max_at": {str(w): max(r["busy_band_at"][str(w)] for r in rows.values()) for w in WIDTHS}},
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
    at = {int(w): v for w, v in line["busy_max_at"].items()}
    rows, faults = {}, []
    groups = [(st.name, sorted(st.glob("*.png"))) for st in sorted(SCR.iterdir()) if st.is_dir()]
    groups.append(("round 1", sorted((STYLE / "draft-1" / "screens").glob("*.1440x900.png")) + sorted((STYLE / "synthesis" / "screens").glob("fight_fell.rim.*.png"))))
    md = [f"Lines, from the first game's accepted screens (anchors.json): hues at least {line['hues_min']:.2f} (their least; their mean {line['hues_mean']:.2f}), "
          f"and a fight holds them with the row of cards left out. A composed fight's figure band is at most as busy as their busiest read at the same width: "
          + ", ".join(f"{100 * at[w]:.1f}% edges at {w} wide" for w in WIDTHS) + ".", ""]
    md.append("Accepted screens:")
    md.append(S.HEAD)
    for name, r in A["screens"].items():
        md.append(S.line(name, r))
    md += ["", "The accepted screens' figure band, read at each width (the measure scales every screen to 1920 x 1080):", "",
           "| screen | " + " | ".join(f"{w} wide" for w in WIDTHS) + " |", "|---|" + "---|" * len(WIDTHS)]
    for name, r in A["screens"].items():
        md.append(f"| {name} | " + " | ".join(f"{100 * r['busy_band_at'][str(w)]:.1f}%" for w in WIDTHS) + " |")
    extra = ["", "Fights, with the row of cards left out, and composed at the measure's own width:", "",
             f"| strength | fight | hues, row out, 1440x900 | hues, row out, 1024x768 | figure band at {OWN[0]}x{OWN[1]} (line {100 * at[OWN[0]]:.1f}%) |", "|---|---|---|---|---|"]
    with tempfile.TemporaryDirectory() as tmp:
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
                md.append(S.line(p.name, m) + f" {lost} |")
                if group == "round 1":
                    continue
                name, wh = p.name.split(".")[0], p.name.split(".")[1]
                W, H = (int(x) for x in wh.split("x"))
                ground = name.startswith("ground_")
                if not ground and m["hue"]["hues"] < line["hues_min"]:
                    faults.append(f"{key}: {m['hue']['hues']:.2f} hues, under the accepted screens' least {line['hues_min']:.2f}")
                if name in FIGHTS:
                    if m["busy_band"] > at[W]:
                        faults.append(f"{key}: figure band {100 * m['busy_band']:.1f}% edges, over the accepted screens' {100 * at[W]:.1f}% at {W} wide")
                    out = S.screen(composed(tmp, name, W, H, group, row=False))["hue"]
                    m["hue_row_out"] = out
                    if out["hues"] < line["hues_min"]:
                        faults.append(f"{key}: {out['hues']:.2f} hues with the row of cards left out, under the accepted screens' least {line['hues_min']:.2f}")
                if m["hue"]["lead"] in ("red", "orange"):
                    faults.append(f"{key}: led by {m['hue']['lead']}")
                if o and o["lost_share"] > OUTLINE_LOST:
                    faults.append(f"{key}: a figure loses {100 * o['lost_share']:.1f}% of its outline")
            if group == "round 1":
                continue
            for name in FIGHTS:
                own = S.screen(composed(tmp, name, *OWN, group))
                rows[f"{group}/{name}.{OWN[0]}x{OWN[1]}"] = {"busy_band": own["busy_band"], "hue": own["hue"], "what": "composed for this measure, not kept"}
                if own["busy_band"] > at[OWN[0]]:
                    faults.append(f"{group}/{name} at {OWN[0]}x{OWN[1]}: figure band {100 * own['busy_band']:.1f}% edges, over the accepted screens' {100 * at[OWN[0]]:.1f}%")
                outs = [rows[f"{group}/{name}.{w}x{h}.png"]["hue_row_out"]["hues"] for w, h in ((1440, 900), (1024, 768))]
                extra.append(f"| {group} | {name} | {outs[0]:.2f} | {outs[1]:.2f} | {100 * own['busy_band']:.1f}% |")
    md += extra
    md += ["", "Faults: " + ("none" if not faults else "")] + [f"- {f}" for f in faults]
    MEAS.mkdir(parents=True, exist_ok=True)
    (MEAS / "screens.json").write_text(json.dumps({"line": line, "rows": rows, "faults": faults}, indent=1) + "\n")
    (MEAS / "screens.md").write_text("\n".join(md) + "\n")
    print("\n".join(md))
    return 1 if faults else 0


if __name__ == "__main__":
    sys.exit(main())
