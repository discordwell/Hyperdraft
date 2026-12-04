import json, statistics
from PIL import Image
from collections import Counter
from meas_calc import L, cr
d = json.load(open("meas.json"))
summary = {}
for key, v in d.items():
    im = Image.open(v["shot"]).convert("RGB"); W, H = im.size
    ui = [r["r"] for r in v["rects"]]
    def inside_ui(x, y):
        return any(rx - 1 <= x <= rx + rw + 1 and ry - 1 <= y <= ry + rh + 1 for (rx, ry, rw, rh) in ui)
    for r in v["rects"]:
        if r["kind"] not in ("chip", "status", "heart"): continue
        x, y, w, h = [int(round(t)) for t in r["r"]]
        inner = [im.getpixel((xx, yy)) for xx in range(x + 3, x + w - 3) for yy in range(y + 3, y + h - 3)]
        fill = Counter((p[0] // 8 * 8, p[1] // 8 * 8, p[2] // 8 * 8) for p in inner).most_common(1)[0][0]
        rim = [im.getpixel((xx, yy)) for xx in range(x, x + w) for yy in (y, y + 1, y + h - 2, y + h - 1)] + [im.getpixel((xx, yy)) for yy in range(y, y + h) for xx in (x, x + 1, x + w - 2, x + w - 1)]
        rimc = max(rim, key=lambda p: cr(p, fill))  # the rim's most distinct colour from the fill
        bg = [im.getpixel((xx, yy)) for pad in range(5, 12) for xx in range(x - pad, x + w + pad) for yy in (y - pad, y + h + pad) if 0 <= xx < W and 0 <= yy < H and not inside_ui(xx, yy)]
        if not bg: continue
        bgL = sorted(L(p) for p in bg)
        med = bg[[L(p) for p in bg].index(bgL[len(bgL) // 2])]
        f_bg = cr(fill, med)
        rim_bg = cr(rimc, med)
        worst = min(max(cr(fill, p), cr(rimc, p)) for p in bg)
        p10 = sorted(max(cr(fill, p), cr(rimc, p)) for p in bg)[len(bg) // 10]
        summary.setdefault(key, []).append(((r["sym"] or r["kind"]) + ":" + r["text"][:8], round(f_bg, 2), round(rim_bg, 2), round(p10, 2)))
for k, rows in summary.items():
    print(k)
    for row in rows: print("   ", row)
