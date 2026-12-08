#!/usr/bin/env python3
"""The hit painting, the recover pose and the idle laid on the character's one canvas as three tinted silhouettes (hit
red, recover green, idle blue; feet on the baseline), so where the recover sits between the other two shows at a glance.

  three.py FINAL_DIR OUT.png ID[:HIT] [...] [--h 380]
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

a = sys.argv[1:]
h = 380
if "--h" in a:
    i = a.index("--h"); h = int(a[i + 1]); del a[i:i + 2]
final, out, specs = Path(a[0]), a[1], a[2:]
cells = []
for spec in specs:
    cid, hit = (spec.split(":") + ["hit"])[:2]
    ims = [Image.open(next(final / f"char.{cid}.{p}{e}" for e in (".webp", ".png") if (final / f"char.{cid}.{p}{e}").exists())).convert("RGBA") for p in (hit, "recover", "idle")]
    base = Image.new("RGBA", ims[0].size, (235, 235, 235, 255))
    for im, col in zip(ims, [(220, 50, 50), (40, 160, 40), (50, 80, 220)]):
        g = Image.new("RGBA", im.size, col + (0,)); g.putalpha(im.getchannel("A").point(lambda v: int(v * 0.38))); base.alpha_composite(g)
    s = h / base.height
    c = base.resize((int(base.width * s), h)); ImageDraw.Draw(c).text((4, 4), f"{cid}: {hit} red, recover green, idle blue", fill=(0, 0, 0, 255))
    cells.append(c)
W = sum(c.width for c in cells) + 6 * len(cells)
sheet = Image.new("RGB", (W, h), (60, 60, 60)); x = 0
for c in cells: sheet.paste(c, (x, 0)); x += c.width + 6
sheet.save(out); print(out, sheet.size)
