"""Finds each figure's head in its idle sprite (final/B) from the alpha channel, for the round head crops the mocks
use in arrival chips, Defeat tiles and on-fill tabs. A standing figure's head is the opaque run in the top 14% of its
painted height; a rat's (the one figure lying along the floor) is the left third, since it faces left.
Writes heads.json: {kind: [cx, cy, r]} in sprite canvas pixels, and heads-sheet.png to check them by eye.

    python3 art-runs/yard-noir/review/ui-v2/glyphs/tools/heads.py
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ART = HERE.parents[3] / "final" / "B"
man = json.loads((ART / "manifest.json").read_text())

out = {}
crops = []
for kind, ch in man["characters"].items():
    if kind == "augie":
        continue
    im = Image.open(ART / f"char.{ch.get('shows', kind)}.idle.webp").convert("RGBA")
    a = im.getchannel("A").point(lambda v: 255 if v > 128 else 0)
    x0, y0, x1, y1 = a.getbbox()
    if ch["height"] < 0.2:
        # Lying along the floor, facing left: the head is the left third of the body.
        band = a.crop((x0, y0, x0 + (x1 - x0) // 3, y1))
        bx0, by0, bx1, by1 = band.getbbox()
        cx, cy = x0 + (bx0 + bx1) / 2, y0 + (by0 + by1) / 2
        r = max(bx1 - bx0, by1 - by0) / 2 * 0.9
    else:
        h = y1 - y0
        band = a.crop((0, y0, im.width, y0 + int(h * 0.14)))
        bx0, by0, bx1, by1 = band.getbbox()
        # A hat brim can be wider than the face: centre on the band's middle rows.
        mid = a.crop((0, y0 + int(h * 0.06), im.width, y0 + int(h * 0.13)))
        mx0, _, mx1, _ = mid.getbbox()
        cx = (mx0 + mx1) / 2
        cy = y0 + h * 0.075
        r = h * 0.085
    # Figures holding something over the head (a pipe, a hooked pole, a sack, a mortarboard): placed by eye.
    by_eye = {"mugger": (178, 192, 62), "debtor": (178, 192, 62), "ragman": (428, 145, 62), "ragpicker": (378, 182, 64), "professor": (314, 122, 58), "jungle_buzzard": (332, 92, 60)}
    if kind in by_eye:
        cx, cy, r = by_eye[kind]
    out[kind] = [round(cx), round(cy), round(r)]
    crops.append((kind, im.crop((int(cx - r), int(cy - r), int(cx + r), int(cy + r))).resize((96, 96))))

(HERE / "heads.json").write_text(json.dumps(out, indent=1))
sheet = Image.new("RGB", (110 * len(crops), 120), (38, 39, 43))
d = ImageDraw.Draw(sheet)
for i, (kind, c) in enumerate(crops):
    sheet.paste(c, (110 * i + 7, 4), c)
    d.text((110 * i + 7, 104), kind, fill=(243, 236, 218))
sheet.save(HERE / "heads-sheet.png")
print(json.dumps(out))
