#!/usr/bin/env python3
"""What the theme stop's page shows of the style (DESIGN 1.3): the picked style's composed screens, and the choice.

  python3 stop_look.py             writes art-runs/yard-delve/style/print/screens/*.jpg: the print as picked, the print
                                   one step further, and the tabletop, five screens each. The stop's page shows that
                                   folder after the story (yard/harness/stop/story.ts) and captions a picture with its
                                   file name, so each name says what the picture is.
  python3 stop_look.py STOP_DIR    also writes STOP_DIR/look/*.jpg and STOP_DIR/look.json ([{file, caption, measures}]):
                                   the choice of strength side by side, a fight a place, and the print beside the
                                   tabletop. STOP_DIR is the run's `stops/1/`; the page prints each caption and measures
                                   line under its picture (yard/harness/stop/read.ts).

Both folders converge: a picture this script did not write is removed from them.

LN16 (5): two treatments were made and both are cool; the print is shown as picked and one step further in colour; the
tabletop (draft-2) is kept whole beside it. LN16 (4): each fight's caption says its furniture is a placeholder.
"""
import json
import sys
from pathlib import Path

from PIL import Image

import screen_measure as S

HERE = Path(__file__).resolve().parent
PKT = HERE.parent
D2 = PKT.parent / "draft-2" / "screens"
SHOWN = PKT.parent / "print" / "screens"
_ANCHORS = json.loads((PKT / "measure" / "anchors.json").read_text())
A = _ANCHORS["line"]
HUES_MAX = max(r["hue"]["hues"] for r in _ANCHORS["screens"].values())

TURN = "The fight's furniture is a placeholder: the turn is T3's, so no energy, cost, piles or End turn is drawn."
# (the screen, its name on the page, its place in a caption, the tabletop's screen)
SCREENS = [
    ("fight_fell", "1-the-Fell-fight-with-placeholder-furniture", "Act 1, the Fell: night blue, the dark in violet, lampstone's green rings.", "fight.fell"),
    ("fight_salt", "2-the-Salt-fight-with-placeholder-furniture", "Act 2, the Salt: the brine's cyan, a sea-green crust on the floor, lilac at the room's sides.", "fight.salt"),
    ("fight_noon", "3-the-Noon-Hall-fight-with-placeholder-furniture", "Act 3, the Noon Hall: white noon, the caged sun's gold, violet only at the corners.", "fight.hall"),
    ("cross_section", "4-the-run", "The run: a dig grid of blocks; Wren's tunnel is blocks taken out.", "run.fell"),
    ("home", "5-the-home", "The home: the Hanging House raised in blocks.", "home"),
]
STRENGTHS = [("picked", "print-as-picked", "as picked"), ("further", "print-one-step-further", "one step further in colour")]
FIRST = ("Two treatments were made in round 1, and both are cool: the print (picked) and the tabletop. The third, meant "
         "to differ in hue and in light, was never made. In its place the print is shown at two strengths: as picked on "
         "the left, one step further in colour on the right. The step further pulls the figures in full-strength inks, "
         "prints each place's back wall and dark in its own strong ink, and fills the intent stamps in rose. ")


def measures(path, fight):
    m = S.screen(path)
    h = m["hue"]
    out = f"{h['hues']:.2f} hues, led by {h['lead']} {100 * h['lead_share']:.0f}%, chroma {m['chroma']:.1f}, strong colour {100 * m['strong']:.0f}%, red plus orange {100 * m['red_orange']:.1f}%"
    if fight:
        out += f", figure band {100 * m['busy_band']:.1f}% edges"
    return out


def lines(fight):
    out = f"The first game's accepted screens hold {A['hues_min']:.2f} to {HUES_MAX:.2f} hues"
    if fight:
        out += f" and at most {100 * A['busy_max_at']['1440']:.1f}% edges in the figure band read at this width ({100 * A['busy_max']:.1f}% at their own)"
    return out + "."


def jpg(im, dst):
    im.convert("RGB").save(dst, quality=82, optimize=True)


def converge(folder, keep):
    for f in folder.iterdir():
        if f.is_file() and f.name not in keep:
            f.unlink()


def shown():
    """The picked style's composed screens, where the stop's page reads them."""
    SHOWN.mkdir(parents=True, exist_ok=True)
    names = []
    for strength, head, _ in STRENGTHS:
        for name, said, _, _ in SCREENS:
            names.append(f"{head}-{said}.jpg")
            jpg(Image.open(PKT / "screens" / strength / f"{name}.1440x900.png"), SHOWN / names[-1])
    for name, said, _, d2 in SCREENS:  # the alternative, kept whole: round 1's screens, with round 1's furniture
        names.append(f"tabletop-the-alternative-{said.replace('with-placeholder-furniture', 'with-round-1s-furniture')}.jpg")
        jpg(Image.open(D2 / f"{d2}.1440x900.png"), SHOWN / names[-1])
    converge(SHOWN, set(names))
    print(f"{SHOWN.relative_to(PKT.parents[3])}: {len(names)} screens, {sum((SHOWN / n).stat().st_size for n in names) / 1e6:.1f} MB")


def side_by_side(left, right):
    a, b = Image.open(left).convert("RGB"), Image.open(right).convert("RGB")
    gap = 24
    out = Image.new("RGB", (a.width + gap + b.width, max(a.height, b.height)), (0xEE, 0xF2, 0xF4))
    out.paste(a, (0, 0))
    out.paste(b, (a.width + gap, 0))
    return out


def look(stop):
    """The choice, side by side, with each half's measures."""
    folder = Path(stop) / "look"
    folder.mkdir(parents=True, exist_ok=True)
    rows = []
    for k, (name, _, what, _) in enumerate(SCREENS):
        fight = name.startswith("fight")
        picked, further = (PKT / "screens" / s / f"{name}.1440x900.png" for s in ("picked", "further"))
        dst = f"strengths-{k + 1}-{name.replace('_', '-')}.jpg"
        jpg(side_by_side(picked, further), folder / dst)
        cap = (FIRST if k == 0 else "The print as picked (left) and one step further in colour (right). ") + what + (f" {TURN}" if fight else "")
        rows.append({"file": dst, "caption": cap, "measures": f"As picked: {measures(picked, fight)}. One step further: {measures(further, fight)}. {lines(fight)}"})
    name, _, what, d2 = SCREENS[0]
    picked, tabletop = PKT / "screens" / "picked" / f"{name}.1440x900.png", D2 / f"{d2}.1440x900.png"
    dst = "print-beside-tabletop-fight-fell.jpg"
    jpg(side_by_side(picked, tabletop), folder / dst)
    rows.append({"file": dst, "caption": "The print as picked (left) beside the tabletop (right), round 1's draft-2: kept whole as the alternative, not redrawn in blocks, with round 1's placeholder furniture. Its five screens are among the composed screens above.",
                 "measures": f"The print: {measures(picked, True)}. The tabletop: {measures(tabletop, True)}. {lines(True)}"})
    converge(folder, {r["file"] for r in rows})
    (Path(stop) / "look.json").write_text(json.dumps(rows, indent=1, ensure_ascii=False) + "\n")
    print(f"{len(rows)} pictures in the look, {sum((folder / r['file']).stat().st_size for r in rows) / 1e6:.1f} MB")


if __name__ == "__main__":
    shown()
    if len(sys.argv) > 1:
        look(sys.argv[1])
