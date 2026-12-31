#!/usr/bin/env python3
"""Whoever stands on a page beside the fights, cut out of the painted sheets in the box the page has for him: python3 pages.py RAW

Wheels at her cart (client/wheels-stands.tsx `CANVAS`: she looks to the left there, and is painted looking to the right), Velvet
over the gifts (client/sellers.tsx: she can't touch the ground, so she hangs a stair step over her shadow), Scuff on the map and
on the title. Each is written under the name its picture always had, into cutouts/small, and is taken before it (client/art.tsx).
"""
import json
import re
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from cut import bleed, cuts
from lay import OUT


def figures(raw, name, n):
    im = Image.open(raw / f"{name}.png").convert("RGBA"); a = np.asarray(im)
    for x0, y0, x1, y1, mask in cuts(im, n, 1):
        part = a[y0:y1, x0:x1].copy(); part[..., 3] = np.where(mask[y0:y1, x0:x1], part[..., 3], 0); yield Image.fromarray(bleed(part))


def under(page, x, y, wide, high, much=.5):
    """The shadow somebody throws on the ground."""
    s = Image.new("L", page.size); ImageDraw.Draw(s).ellipse((x - wide / 2, y - high / 2, x + wide / 2, y + high / 2), fill=round(255 * much)); page.paste(Image.new("RGBA", page.size, (8, 8, 12, 255)), mask=s.filter(ImageFilter.GaussianBlur(high * .3)))


def saved(im, name): im.save(OUT / "small" / f"{name}.webp", quality=88, method=5, alpha_quality=95); print(name, im.size)


def main():
    raw = Path(sys.argv[1]).resolve()
    # Wheels: 820 px high, her crown 1/2.2*1.8 of it, her soles .2/2.2 over its foot, she herself .88/2.6 from its left.
    tall = 820 * 1.8 / 2.2; size = (969, 820)
    three = [ImageOps.mirror(f) for f in figures(raw, "wheels-1", 3)]; k = tall / three[0].height
    for mood, f in zip(("", "-glad", "-worried"), three):
        f = f.resize((round(f.width * k), round(f.height * k)), Image.LANCZOS); page = Image.new("RGBA", size); foot = 820 * (1 - .2 / 2.2)
        # Her wheels are what is lowest in the left half of it.
        low = np.where((np.asarray(f)[-24:, : f.width * 6 // 10, 3] > 128).any(0))[0]; mid = (low.min() + low.max()) / 2; x = round(969 * .88 / 2.6 - mid)
        under(page, x + f.width / 2, foot, f.width * .95, 46); page.alpha_composite(f, (max(0, x), round(foot - f.height)))
        # She comes to the page of a won fight from the other side.
        for at in ("shop", "home") if mood == "" else ("shop",): saved(page, f"person.wheels.{at}{mood}")
        if mood != "-worried": saved(ImageOps.mirror(page), f"person.wheels.won{mood}")
    # And small, beside a word in the wiki.
    small = three[0].copy(); small.thumbnail((400, 342), Image.LANCZOS); saved(small, "person.mentor")
    velvet = next(figures(raw, "velvet-1", 2)); f = velvet.resize((round(velvet.width * 800 / velvet.height), 800), Image.LANCZOS); page = Image.new("RGBA", (1040, 1200)); air = 96
    under(page, 520, 1200 - 22, f.width * .8, 34, .6); page.alpha_composite(f, (round(520 - f.width / 2), 1200 - 28 - air - f.height)); saved(page, "char.villain.sit")
    im = Image.open(raw / "player-1.png").convert("RGBA"); a = np.asarray(im); x0, y0, x1, y1, mask = cuts(im, 4, 1)[0]; part = a[y0:y1, x0:x1].copy(); part[..., 3] = np.where(mask[y0:y1, x0:x1], part[..., 3], 0)
    her = Image.fromarray(bleed(part)); her.thumbnail((480, 480), Image.LANCZOS); saved(her, "person.player")
    # Her Wood Chipper as a page with no 3D stands it (client/chipper.tsx `PICTURE`: 1.4 times as wide as it, its ground at the bottom): waiting, and once it has had its card.
    k = 270 / 383; all_ = [f.resize((round(f.width * k), round(f.height * k)), Image.LANCZOS) for f in figures(raw, "chipper-1", 4)]
    for f, foot, name in ((all_[0], .57, "thing.chipper"), (all_[3], .545, "thing.chipper_fed")):
        page = Image.new("RGBA", (420, 375)); under(page, 205, 368, 330, 14); page.alpha_composite(f, (round(210 - f.width * foot), 371 - f.height)); saved(page, name)
    # The places by the road and what hangs or stands in them (client/skin/hole.ts, rest.tsx, stash.tsx), each thing 480 px wide.
    # The Stash is a little lower than it was painted, so that what is sprayed over the hole is on a desk's page with it.
    for big, name, foot, high in (("rest-room", "rest", 1024, 1024), ("hide-hole", "hide", 904, 840)): Image.open(raw / f"{big}.png").convert("RGB").crop((0, 0, 1536, foot)).resize((1536, high), Image.LANCZOS).save(OUT.parent / f"thing.{name}.webp", quality=86, method=6)
    for sheet, names in (("hang-1", ("hang_rest", "hang_upgrade")), ("things-road-1", ("hide_upgrade", "hang_roped"))):
        if not (raw / f"{sheet}.png").exists(): continue
        for f, name in zip(figures(raw, sheet, 2), names): f = f.resize((480, round(f.height * 480 / f.width)), Image.LANCZOS); f.save(OUT.parent / f"thing.{name}.webp", quality=88, method=6, alpha_quality=95); print(name, f.size, f"ends at {f.height / 480:.3f}")
    # She on the map as she rides over it (client/ride.tsx) and on a stage the page draws itself, by her poses there: her wheels' middle .46 from the left and .942 down.
    text = (OUT.parents[4] / "yard/games/only-skating/client/skin/cutouts/sheets.ts").read_text(); at = json.loads(re.search(r'"scuff": \{.*?cuts: (\{.*?\}) \}', text).group(1)); sheet = Image.open(OUT / "scuff.webp").convert("RGBA")
    for pose, name in (("rides", "idle"), ("fifty", "grind"), ("struck", "hit"), ("down", "defeat")):
        x, y, w, h, fx, fy = (round(v) for v in at[pose][:6]); page = Image.new("RGBA", (520, 600)); f = sheet.crop((x, y, x + w, y + h)); k = 350 / at["rides"][3]; f = f.resize((round(w * k), round(h * k)), Image.LANCZOS)
        page.alpha_composite(f, (max(0, min(520 - f.width, round(520 * .46 - fx * k))), round(600 * .942 - fy * k))); page.save(OUT.parent / f"char.player.{name}.webp", quality=90, method=6)
    # On the title; and there on the golden board, once this browser has seen the good ending.
    for big, name in (("title-scuff", "title"), ("title-gold", "gold")):
        if not (raw / f"{big}.png").exists(): continue
        f = next(figures(raw, big, 1)); k = 716 / f.height; f = f.resize((round(f.width * k), 716), Image.LANCZOS); page = Image.new("RGBA", (max(1075, f.width + 20), 794)); under(page, page.width / 2, 760, f.width * .7, 34); page.alpha_composite(f, (round((page.width - f.width) / 2), 762 - 716)); saved(page, f"char.player.{name}")


if __name__ == "__main__": main()
