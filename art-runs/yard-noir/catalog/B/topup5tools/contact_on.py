#!/usr/bin/env python3
"""Where each contact frame's blow lands on the detective: his hurt pose and the attacker's contact at game size (1440
wide, a 1672x941 plate, both feet on one floor), the attacker moved left until its leading end (the alpha's leftmost
column) touches the detective's front edge. A green line marks 55% of the attacker's idle height (the look's gate).

  contact_on.py FINAL_DIR OUT.png ID [ID ...]
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw

final, out, ids = Path(sys.argv[1]), sys.argv[2], sys.argv[3:]
man = json.loads((final / "manifest.json").read_text())
s = (1440 * 941 / 1672) / man["stage"]["spritePxPerUnit"]


def load(cid, pose):
    q = next(final / f"char.{cid}.{pose}{e}" for e in (".webp", ".png") if (final / f"char.{cid}.{pose}{e}").exists())
    im = Image.open(q).convert("RGBA")
    return im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))))


cells = []
aug = load("augie", "hurt"); ab = aug.getchannel("A").point(lambda v: 255 if v > 128 else 0).getbbox()
for cid in ids:
    c = man["characters"][cid]
    p = load(cid, "contact"); pb = p.getchannel("A").point(lambda v: 255 if v > 128 else 0).getbbox()
    idle = load(cid, "idle"); ib = idle.getchannel("A").point(lambda v: 255 if v > 128 else 0).getbbox()
    W, H = 60 + ab[2] - ab[0] + pb[2] - pb[0] + 40, max(aug.height, p.height) + 40
    floor = H - 20
    cell = Image.new("RGBA", (W, H), (225, 225, 225, 255))
    ax = 20 - ab[0]
    cell.alpha_composite(aug, (ax, floor - int(man["characters"]["augie"]["baseline"] * s)))
    px = ax + ab[2] - pb[0]
    cell.alpha_composite(p, (px, floor - int(c["baseline"] * s)))
    d = ImageDraw.Draw(cell)
    g = floor - 0.55 * (c["baseline"] * s - ib[1])
    d.line([(0, g), (W, g)], fill=(0, 150, 0, 255), width=1)
    d.line([(0, floor), (W, floor)], fill=(200, 0, 0, 255), width=1)
    d.text((4, 4), f"{cid}/contact on augie/hurt", fill=(0, 0, 0, 255))
    cells.append(cell)
W = sum(x.width for x in cells) + 6 * len(cells); H = max(x.height for x in cells)
sheet = Image.new("RGB", (W, H), (60, 60, 60)); x = 0
for cell in cells: sheet.paste(cell, (x, H - cell.height)); x += cell.width + 6
sheet.save(out); print(out, sheet.size)
