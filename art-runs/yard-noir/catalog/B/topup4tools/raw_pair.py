#!/usr/bin/env python3
"""A raw pose beside, and over, its raw idle at the finals' one scale (each cropped to its alpha box, feet on one line),
on a light grey ground: the idle as a blue ghost under the pose, a red line at the feet and a green one at 55% of the
idle's height (the look's contact gate).

  raw_pair.py RAW_DIR OUT.png ID:pose [ID:pose ...] [--h 520]
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw


def crop(p):
    im = Image.open(p).convert("RGBA")
    return im.crop(im.getchannel("A").point(lambda v: 255 if v > 128 else 0).getbbox())


def main():
    a = sys.argv[1:]
    h = 520
    if "--h" in a:
        i = a.index("--h"); h = int(a[i + 1]); del a[i:i + 2]
    raw, out, specs = Path(a[0]), a[1], a[2:]
    cells = []
    for spec in specs:
        cid, pose = spec.split(":")
        idle, p = crop(raw / f"char.{cid}.idle.png"), crop(raw / f"char.{cid}.{pose}.png")
        s = h * 0.8 / idle.height
        idle = idle.resize((int(idle.width * s), int(idle.height * s)))
        p = p.resize((max(1, int(p.width * s)), max(1, int(p.height * s))))
        W = max(idle.width, p.width) + 40
        H = max(idle.height, p.height) + 40
        base = H - 20
        cell = Image.new("RGBA", (W, H), (225, 225, 225, 255))
        ghost = Image.new("RGBA", idle.size, (60, 90, 200, 0))
        ghost.putalpha(idle.getchannel("A").point(lambda v: int(v * 0.45)))
        cell.alpha_composite(ghost, (W - 20 - idle.width, base - idle.height))
        cell.alpha_composite(p, (W - 20 - p.width, base - p.height))
        d = ImageDraw.Draw(cell)
        d.line([(0, base), (W, base)], fill=(220, 0, 0, 255), width=2)
        g = int(base - 0.55 * idle.height)
        d.line([(0, g), (W, g)], fill=(0, 160, 0, 255), width=2)
        d.text((4, 4), spec, fill=(0, 0, 0, 255))
        cells.append(cell)
    W = sum(c.width for c in cells) + 6 * len(cells)
    H = max(c.height for c in cells)
    sheet = Image.new("RGBA", (W, H), (90, 90, 90, 255))
    x = 0
    for c in cells:
        sheet.alpha_composite(c, (x, H - c.height)); x += c.width + 6
    sheet.convert("RGB").save(out)
    print(out, sheet.size)


if __name__ == "__main__":
    main()
