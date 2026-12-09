#!/usr/bin/env python3
"""A plate with figures standing on it as the stage stands them: feet on 0.82 of the plate's height (plus a lift),
each canvas drawn at its manifest height (a bystander at 0.85 of it, as the client shows one), its anchor at x.

  inplace.py FINAL_DIR PLATE OUT.png [--w 1440] [--flip] WHO@X[@LIFT] ...
  WHO: char:<id>:<pose> or person:<id>
"""
import json, sys
from pathlib import Path
from PIL import Image

def load(final, f):
    for ext in (".webp", ".png"):
        q = Path(final) / (f + ext)
        if q.exists():
            return Image.open(q).convert("RGBA")
    raise SystemExit(f"no final {f} in {final}")

a = sys.argv[1:]
w = 1440; flip = False
if "--w" in a:
    i = a.index("--w"); w = int(a[i + 1]); del a[i:i + 2]
if "--flip" in a:
    a.remove("--flip"); flip = True
final, plate, out, whos = a[0], a[1], a[2], a[3:]
man = json.loads((Path(final) / "manifest.json").read_text())
bg = load(final, plate) if not Path(plate).exists() else Image.open(plate).convert("RGBA")
if flip:
    bg = bg.transpose(Image.FLIP_LEFT_RIGHT)
H = int(bg.height * w / bg.width)
bg = bg.resize((w, H))
for spec in whos:
    parts = spec.split("@")
    who, x = parts[0], float(parts[1]); lift = float(parts[2]) if len(parts) > 2 else 0.0
    kind, *rest = who.split(":")
    if kind == "char":
        cid, pose = rest; e = man["characters"][cid]; im = load(final, f"char.{cid}.{pose}"); hscale = 1.0
    else:
        cid = rest[0]; e = man["people"][cid]; im = load(final, f"person.{cid}"); hscale = 0.85
    px_per_unit = H / 1.0
    s = (H / man["stage"]["spritePxPerUnit"]) * hscale
    im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))))
    feet_y = (0.82 - lift) * H
    ax = x * w - e["anchor"] * s
    ay = feet_y - e["baseline"] * s
    bg.alpha_composite(im, (int(ax), int(ay)))
bg.convert("RGB").save(out)
print(out, bg.size)
