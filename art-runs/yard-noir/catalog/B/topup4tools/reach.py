#!/usr/bin/env python3
"""How high a contact frame's blow lands: the leading end of the figure (its alpha's furthest column toward the way it
faces) as a share of the idle's height above the baseline, both on the character's final canvas.

  reach.py FINAL_DIR ID [ID ...]        reads manifest.json for each character's facing and baseline
  reach.py --raw RAW_DIR ID [ID ...]     the same on the raw images (facing left): the finals scale every pose by the
                                         idle's one constant, so the share is the same in raw pixels

The look's gate (art-topup-4-look.md, failure 3): the weapon's end at 55% or more of the idle's height.
"""
import json
import sys
from pathlib import Path

from PIL import Image


def alpha_box(path):
    a = Image.open(path).convert("RGBA").getchannel("A").point(lambda v: 255 if v > 128 else 0)
    return a, a.getbbox()


def end_of(a, box, left):
    px = a.load()
    cols = range(box[0], box[2]) if left else range(box[2] - 1, box[0] - 1, -1)
    ys, n = [], 0
    for x in cols:
        col = [y for y in range(box[1], box[3]) if px[x, y]]
        if col:
            ys += col
            n += 1
        if n >= 6:
            break
    return sum(ys) / len(ys)


def raw_main(raw, ids):
    for cid in ids:
        _, ibox = alpha_box(raw / f"char.{cid}.idle.png")
        a, box = alpha_box(raw / f"char.{cid}.contact.png")
        y = end_of(a, box, True)
        print(json.dumps({"id": cid, "end_share": round((box[3] - y) / (ibox[3] - ibox[1]), 3), "end_x_share": round(box[0] / a.size[0], 3)}))


def main():
    if sys.argv[1] == "--raw":
        return raw_main(Path(sys.argv[2]), sys.argv[3:])
    final = Path(sys.argv[1])
    man = json.loads((final / "manifest.json").read_text())
    for cid in sys.argv[2:]:
        c = man["characters"][cid]
        base = c["baseline"]
        def find(pose):
            for ext in ("webp", "png"):
                p = final / f"char.{cid}.{pose}.{ext}"
                if p.exists():
                    return p
        _, ibox = alpha_box(find("idle"))
        idle_h = base - ibox[1]
        a, box = alpha_box(find("contact"))
        w, h = a.size
        px = a.load()
        left = c["facing"] == "left"
        cols = range(box[0], box[2]) if left else range(box[2] - 1, box[0] - 1, -1)
        # The leading end: the first few columns of alpha toward the facing side, their rows' middle.
        ys, n = [], 0
        for x in cols:
            col = [y for y in range(box[1], box[3]) if px[x, y]]
            if col:
                ys += col
                n += 1
            if n >= 6:
                break
        y = sum(ys) / len(ys)
        print(json.dumps({"id": cid, "end_share": round((base - y) / idle_h, 3), "end_x": box[0] if left else box[2], "end_y": round(y), "idle_h": idle_h, "baseline": base}))


if __name__ == "__main__":
    main()
