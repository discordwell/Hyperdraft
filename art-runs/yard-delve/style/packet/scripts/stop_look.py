#!/usr/bin/env python3
"""The theme stop's look (DESIGN 1.3): the print at two strengths and the tabletop beside it, as composed screens.

  python3 stop_look.py STOP_DIR      writes STOP_DIR/look/*.jpg and STOP_DIR/look.json ([{file, caption, measures}])

STOP_DIR is the run's `stops/1/`. The stop page (yard/harness/stop/read.ts) embeds the pictures in look.json's order
and prints each caption and measures line under its picture. LN16 (5): two treatments were made and both are cool;
the print is shown as picked and one step further in colour; the tabletop (draft-2) is kept whole beside it.
"""
import json
import sys
from pathlib import Path

from PIL import Image

import screen_measure as S

HERE = Path(__file__).resolve().parent
PKT = HERE.parent
D2 = PKT.parent / "draft-2" / "screens"
_ANCHORS = json.loads((PKT / "measure" / "anchors.json").read_text())
A = _ANCHORS["line"]
HUES_MAX = max(r["hue"]["hues"] for r in _ANCHORS["screens"].values())

TURN = "The fight's furniture is a placeholder: the turn is T3's, so no energy, cost, piles or End turn is drawn."
PLACES = [
    ("fight_fell", "Act 1, the Fell: night blue, the dark in violet, lampstone's green rings."),
    ("fight_salt", "Act 2, the Salt: cyan and sea-green, a drystone wall of salt blocks."),
    ("fight_noon", "Act 3, the Noon Hall: white noon, the caged sun's gold, violet only in the shadows."),
    ("cross_section", "The run: a dig grid of blocks; Wren's tunnel is blocks taken out."),
    ("home", "The home: the Hanging House raised in blocks."),
]
TABLETOP = [("fight.fell", "Act 1"), ("fight.salt", "Act 2"), ("fight.hall", "Act 3"), ("run.fell", "the run"), ("home", "the home")]
FIRST = ("Two treatments were made in round 1, and both are cool: the print (picked) and the tabletop. The third, meant "
         "to differ in hue and in light, was never made. In its place the print is shown at two strengths. ")


def measures(path, fight):
    m = S.screen(path)
    h = m["hue"]
    out = (f"{h['hues']:.2f} hues (the first game's accepted screens: {A['hues_min']:.2f} to {HUES_MAX:.2f}); led by {h['lead']} "
           f"{100 * h['lead_share']:.0f}%; red plus orange {100 * m['red_orange']:.1f}%")
    if fight:
        out += f"; figure band {100 * m['busy_band']:.1f}% edges (accepted: at most {100 * A['busy_max']:.1f}%)"
    return out


def jpg(src, dst):
    Image.open(src).convert("RGB").save(dst, quality=82, optimize=True)


def main(stop):
    look = Path(stop) / "look"
    look.mkdir(parents=True, exist_ok=True)
    rows = []
    for strength, label in (("picked", "The print as picked"), ("further", "The print one step further in colour")):
        for k, (name, what) in enumerate(PLACES):
            src = PKT / "screens" / strength / f"{name}.1440x900.png"
            dst = f"print-{strength}-{name.replace('_', '-')}.jpg"
            jpg(src, look / dst)
            cap = f"{label}. {what}" + (f" {TURN}" if name.startswith("fight") else "")
            if strength == "picked" and k == 0:
                cap = FIRST + cap
            rows.append({"file": dst, "caption": cap, "measures": measures(src, name.startswith("fight"))})
    for name, what in TABLETOP:
        src = D2 / f"{name}.1440x900.png"
        dst = f"tabletop-{name.replace('.', '-')}.jpg"
        jpg(src, look / dst)
        cap = f"The tabletop (round 1's draft-2, kept whole as the alternative, not redrawn in blocks): {what}, with round 1's placeholder furniture."
        rows.append({"file": dst, "caption": cap, "measures": measures(src, name.startswith("fight"))})
    (Path(stop) / "look.json").write_text(json.dumps(rows, indent=1, ensure_ascii=False) + "\n")
    print(f"{len(rows)} pictures, {sum((look / r['file']).stat().st_size for r in rows) / 1e6:.1f} MB")


if __name__ == "__main__":
    main(sys.argv[1])
