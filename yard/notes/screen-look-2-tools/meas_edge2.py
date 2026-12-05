# Chip edge contrast with the dark ring T2 added: the chip's tones are its fill, its rim, and the darkest pixel just
# outside its box (the ring); each picture pixel round it (5 to 12 px out, not under another part) is held to the best
# of the three. Number contrast: the chip's number glyph colour against its fill.
import json
from PIL import Image
from collections import Counter
from meas_calc import L, cr
d = json.load(open("meas2.json"))
rows = []
for key, v in d.items():
    im = Image.open(v["shot"]).convert("RGB"); W, H = im.size
    ui = [r["r"] for r in v["rects"]]
    def inside_ui(x, y):
        return any(rx - 3 <= x <= rx + rw + 3 and ry - 3 <= y <= ry + rh + 3 for (rx, ry, rw, rh) in ui)
    for r in v["rects"]:
        if r["kind"] not in ("chip", "status", "heart"): continue
        x, y, w, h = [int(round(t)) for t in r["r"]]
        if w < 8 or h < 8: continue
        inner = [im.getpixel((xx, yy)) for xx in range(x + 3, x + w - 3) for yy in range(y + 3, y + h - 3) if 0 <= xx < W and 0 <= yy < H]
        if not inner: continue
        fill = Counter((p[0] // 8 * 8, p[1] // 8 * 8, p[2] // 8 * 8) for p in inner).most_common(1)[0][0]
        border = [im.getpixel((xx, yy)) for xx in range(x, x + w) for yy in (y, y + h - 1) if 0 <= xx < W and 0 <= yy < H] + [im.getpixel((xx, yy)) for yy in range(y, y + h) for xx in (x, x + w - 1) if 0 <= xx < W and 0 <= yy < H]
        rim = max(border, key=lambda p: cr(p, fill))
        ringband = [im.getpixel((xx, yy)) for pad in (1, 2) for xx in range(x - pad, x + w + pad) for yy in (y - pad, y + h + pad - 1) if 0 <= xx < W and 0 <= yy < H]
        ring = min(ringband, key=L) if ringband else fill
        tones = [fill, rim, ring]
        bg = [im.getpixel((xx, yy)) for pad in range(5, 12) for xx in range(x - pad, x + w + pad) for yy in (y - pad, y + h + pad) if 0 <= xx < W and 0 <= yy < H and not inside_ui(xx, yy)]
        if len(bg) < 20: continue
        scores = sorted(max(cr(t, p) for t in tones) for p in bg)
        rows.append((scores[0], scores[len(scores) // 10], key, r["kind"], r["sym"], r["text"][:10], round(cr(ring, fill), 2)))
rows.sort()
print("worst edges (min, p10, state, kind, sym, text, ring vs fill):")
for row in rows[:15]: print("  ", tuple(round(x, 2) if isinstance(x, float) else x for x in row))
print("count", len(rows), "under 3 at min:", sum(1 for r in rows if r[0] < 3), "under 3 at p10:", sum(1 for r in rows if r[1] < 3))
