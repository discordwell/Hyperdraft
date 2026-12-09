#!/usr/bin/env python3
"""Lay each character's poses side by side on its manifest canvas, feet on one baseline, on a grey ground.

  poses_row.py FINAL_DIR OUT.png ID[:pose,pose...] ... [--h 300]
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw

def load(final, f):
    p = Path(final) / f
    for ext in (".webp", ".png"):
        q = Path(str(p) + ext)
        if q.exists():
            return Image.open(q).convert("RGBA")
    return None

def main():
    a = sys.argv[1:]
    h = 300
    if "--h" in a:
        i = a.index("--h"); h = int(a[i + 1]); del a[i:i + 2]
    final, out, ids = a[0], a[1], a[2:]
    man = json.loads((Path(final) / "manifest.json").read_text())
    rows = []
    for spec in ids:
        cid, _, poses = spec.partition(":")
        c = man["characters"][cid]
        poses = poses.split(",") if poses else c["poses"]
        cw, ch = c["canvas"]
        s = h / ch
        cells = []
        for p in poses:
            im = load(final, f"char.{cid}.{p}")
            cell = Image.new("RGBA", (int(cw * s) + 8, h + 24), (150, 150, 150, 255))
            if im is not None:
                cell.alpha_composite(im.resize((int(cw * s), h)), (4, 0))
            d = ImageDraw.Draw(cell)
            d.line([(0, int(c["baseline"] * s)), (cell.width, int(c["baseline"] * s))], fill=(255, 0, 0, 255))
            ax = 4 + int(c["anchor"] * s); d.line([(ax, 0), (ax, h)], fill=(0, 0, 255, 255))
            d.text((4, h + 6), f"{cid}/{p}", fill=(0, 0, 0, 255))
            cells.append(cell)
        rows.append(cells)
    W = max(sum(c.width for c in r) for r in rows)
    sheet = Image.new("RGBA", (W, sum(r[0].height for r in rows)), (120, 120, 120, 255))
    y = 0
    for r in rows:
        x = 0
        for c in r:
            sheet.alpha_composite(c, (x, y)); x += c.width
        y += r[0].height
    sheet.convert("RGB").save(out)
    print(out, sheet.size)

main()
