#!/usr/bin/env python3
"""How far the head jumps on each cut the stage makes between a hit painting and rest, with and without the recover pose
between them: the head (the middle of the alpha's top 12 rows) and the drawn height, in px at game size (1440 wide, a
1672x941 plate: canvas px x 810 / spritePxPerUnit), on the manifest's one canvas with feet on its baseline.

  recover_gap.py FINAL_DIR ID[:HIT] [ID[:HIT] ...]      HIT is the hit pose's name (default hit; the detective's is hurt)

The motion look (yard-anim notes/motion-look.md, defect 7) measured hurt to idle at about 30 px for the detective.
"""
import json, math, sys
from pathlib import Path
from PIL import Image

GAME_H = 1440 * 941 / 1672


def load(final, f):
    for ext in (".webp", ".png"):
        q = Path(final) / (f + ext)
        if q.exists():
            return Image.open(q).convert("RGBA")
    raise SystemExit(f"no final {f}")


def head(im):
    a = im.getchannel("A").point(lambda v: 255 if v > 128 else 0)
    box = a.getbbox()
    rb = a.crop((0, box[1], im.width, box[1] + 12)).getbbox()
    return ((rb[0] + rb[2]) / 2, box[1]), box[3] - box[1]


def main():
    final, specs = sys.argv[1], sys.argv[2:]
    man = json.loads((Path(final) / "manifest.json").read_text())
    s = GAME_H / man["stage"]["spritePxPerUnit"]
    for spec in specs:
        cid, hit = (spec.split(":") + ["hit"])[:2]
        pts = {p: head(load(final, f"char.{cid}.{p}")) for p in (hit, "recover", "idle")}
        d = lambda a, b: math.dist(pts[a][0], pts[b][0]) * s
        dh = lambda a, b: abs(pts[a][1] - pts[b][1]) * s
        print(json.dumps({"id": cid, "hit_to_idle": round(d(hit, "idle"), 1), "hit_to_recover": round(d(hit, "recover"), 1), "recover_to_idle": round(d("recover", "idle"), 1),
                          "height_hit_to_idle": round(dh(hit, "idle"), 1), "height_hit_to_recover": round(dh(hit, "recover"), 1), "height_recover_to_idle": round(dh("recover", "idle"), 1),
                          "largest_cut_before": round(d(hit, "idle"), 1), "largest_cut_after": round(max(d(hit, "recover"), d("recover", "idle")), 1)}))


main()
