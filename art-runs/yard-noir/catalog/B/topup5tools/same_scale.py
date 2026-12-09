#!/usr/bin/env python3
"""Poses of one character side by side at canvas scale (one factor for all, no per-pose fit), so head sizes compare by
eye: the check behind a drawn-scale entry or its absence (finals.ts DRAWN_SCALE).

  same_scale.py FINAL_DIR OUT.png ID:pose,pose[,...] [ID:... ...] [--s 0.5]
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

a = sys.argv[1:]
s = 0.5
if "--s" in a:
    i = a.index("--s"); s = float(a[i + 1]); del a[i:i + 2]
final, out, specs = Path(a[0]), a[1], a[2:]
rows = []
for spec in specs:
    cid, poses = spec.split(":")
    cells = []
    for p in poses.split(","):
        q = next(final / f"char.{cid}.{p}{e}" for e in (".webp", ".png") if (final / f"char.{cid}.{p}{e}").exists())
        im = Image.open(q).convert("RGBA")
        bg = Image.new("RGBA", im.size, (215, 215, 215, 255)); bg.alpha_composite(im)
        bg = bg.resize((int(im.width * s), int(im.height * s)))
        ImageDraw.Draw(bg).text((4, 4), f"{cid}/{p}", fill=(0, 0, 0, 255)); cells.append(bg)
    W = sum(c.width for c in cells) + 6 * len(cells); H = max(c.height for c in cells)
    r = Image.new("RGBA", (W, H), (60, 60, 60, 255)); x = 0
    for c in cells: r.alpha_composite(c, (x, H - c.height)); x += c.width + 6
    rows.append(r)
W = max(r.width for r in rows); H = sum(r.height for r in rows) + 6 * len(rows)
sheet = Image.new("RGB", (W, H), (60, 60, 60)); y = 0
for r in rows: sheet.paste(r, (0, y), r); y += r.height + 6
sheet.save(out); print(out, sheet.size)
