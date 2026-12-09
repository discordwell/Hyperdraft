#!/usr/bin/env python3
"""Every attack painting in a final set beside its character's idle, on the manifest canvas, feet on the baseline, so a
reader can judge which show the weapon raised (the blow not yet landed) and which show it landed.

  attacks.py FINAL_DIR OUT_PREFIX [--h 300] [--per 4]

Writes OUT_PREFIX_<n>.png, a few characters a sheet (--per rows each), each row: idle, then every pose whose name starts
with "attack", then any contact. The leading end is not measured here: the eye judges raised against landed.
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw

def load(final, f):
    for ext in (".webp", ".png"):
        q = Path(final) / (f + ext)
        if q.exists():
            return Image.open(q).convert("RGBA")
    return None

def cell(im, c, h, text):
    base = Image.new("RGBA", im.size, (215, 215, 215, 255)); base.alpha_composite(im)
    s = h / base.height
    out = base.resize((max(1, int(base.width * s)), h))
    d = ImageDraw.Draw(out)
    d.line([(0, int(c["baseline"] * s)), (out.width, int(c["baseline"] * s))], fill=(220, 0, 0, 255), width=1)
    lab = Image.new("RGBA", (out.width, h + 18), (28, 28, 28, 255)); lab.alpha_composite(out)
    ImageDraw.Draw(lab).text((3, h + 3), text, fill=(240, 240, 240, 255))
    return lab

def main():
    a = sys.argv[1:]
    h, per = 300, 4
    if "--h" in a: i = a.index("--h"); h = int(a[i + 1]); del a[i:i + 2]
    if "--per" in a: i = a.index("--per"); per = int(a[i + 1]); del a[i:i + 2]
    final, prefix = a[0], a[1]
    man = json.loads((Path(final) / "manifest.json").read_text())
    rows = []
    for cid, c in sorted(man["characters"].items()):
        poses = [p for p in c["poses"] if p == "idle" or p.startswith("attack") or p == "contact"]
        if not any(p.startswith("attack") for p in poses): continue
        cells = [cell(load(final, f"char.{cid}.{p}"), c, h, f"{cid}/{p}") for p in poses]
        W = sum(x.width for x in cells) + 6 * (len(cells) - 1)
        r = Image.new("RGBA", (W, h + 18), (28, 28, 28, 255)); x = 0
        for k in cells: r.alpha_composite(k, (x, 0)); x += k.width + 6
        rows.append(r)
    for n in range(0, len(rows), per):
        chunk = rows[n:n + per]
        W = max(r.width for r in chunk); H = sum(r.height for r in chunk) + 6 * (len(chunk) - 1)
        s = Image.new("RGBA", (W, H), (28, 28, 28, 255)); y = 0
        for r in chunk: s.alpha_composite(r, (0, y)); y += r.height + 6
        out = f"{prefix}_{n // per + 1}.png"; s.convert("RGB").save(out); print(out, len(chunk))

main()
