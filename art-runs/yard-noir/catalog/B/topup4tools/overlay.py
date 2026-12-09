#!/usr/bin/env python3
"""Lay a new pose over its character's idle as the stage swaps them: both on the manifest's one canvas, feet on its
baseline and anchor. The idle shows as a blue ghost, the pose at full strength; a red baseline, a blue anchor line.

  overlay.py FINAL_DIR OUT.png ID:pose [ID:pose ...] [--h 360]

Prints, per pose, the alpha box against the idle's: top, bottom, left, right in canvas px, and the head shift
(the topmost alpha row's middle) so a jump shows as a number too.
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops

def load(final, f):
    for ext in (".webp", ".png"):
        q = Path(final) / (f + ext)
        if q.exists():
            return Image.open(q).convert("RGBA")
    raise SystemExit(f"no final {f}")

def head(im):
    a = im.getchannel("A").point(lambda v: 255 if v > 128 else 0)
    box = a.getbbox()
    top = box[1]
    row = a.crop((0, top, im.width, top + 12))
    rb = row.getbbox()
    return box, ((rb[0] + rb[2]) // 2 if rb else None)

def main():
    a = sys.argv[1:]
    h = 360
    if "--h" in a:
        i = a.index("--h"); h = int(a[i + 1]); del a[i:i + 2]
    final, out, specs = a[0], a[1], a[2:]
    man = json.loads((Path(final) / "manifest.json").read_text())
    cells = []
    for spec in specs:
        cid, pose = spec.split(":")
        c = man["characters"][cid]
        idle = load(final, f"char.{cid}.idle"); p = load(final, f"char.{cid}.{pose}")
        ib, ih = head(idle); pb, ph = head(p)
        print(f"{cid}/{pose}: canvas {c['canvas']} baseline {c['baseline']} anchor {c['anchor']}; idle box {ib} head x {ih}; pose box {pb} head x {ph}; bottom {pb[3]-ib[3]:+d} px")
        ghost = Image.new("RGBA", idle.size, (60, 90, 200, 0))
        ghost.putalpha(idle.getchannel("A").point(lambda v: v * 0.45))
        base = Image.new("RGBA", idle.size, (225, 225, 225, 255))
        base.alpha_composite(ghost); base.alpha_composite(p)
        s = h / base.height
        cell = base.resize((max(1, int(base.width * s)), h))
        d = ImageDraw.Draw(cell)
        d.line([(0, int(c["baseline"] * s)), (cell.width, int(c["baseline"] * s))], fill=(220, 0, 0, 255), width=2)
        d.line([(int(c["anchor"] * s), 0), (int(c["anchor"] * s), h)], fill=(0, 0, 220, 255))
        lab = Image.new("RGBA", (cell.width, 18), (255, 255, 255, 255)); ImageDraw.Draw(lab).text((3, 3), spec, fill=(0, 0, 0, 255))
        full = Image.new("RGBA", (cell.width, h + 18)); full.alpha_composite(cell); full.alpha_composite(lab, (0, h))
        cells.append(full)
    W = sum(c.width for c in cells) + 6 * len(cells)
    sheet = Image.new("RGBA", (W, h + 18), (90, 90, 90, 255)); x = 0
    for c in cells:
        sheet.alpha_composite(c, (x, 0)); x += c.width + 6
    sheet.convert("RGB").save(out); print(out, sheet.size)

main()
