import json, colorsys
from PIL import Image
d = json.load(open("meas2.json"))
def bucket(h):
    deg = h * 360
    if deg >= 345 or deg < 15: return "red"
    if deg < 45: return "orange"
    if deg < 70: return "yellow"
    if deg < 170: return "green"
    if deg < 260: return "blue-slate"
    return "magenta"
tot = {}
print("state | px | saturated% | near-black% | by hue (of saturated)")
for key, v in d.items():
    im = Image.open(v["shot"]).convert("RGB")
    seen = set(); cnt = {}; n = 0; sat = 0; dark = 0
    for r in v["rects"]:
        if r["kind"] in ("line", "hp"): continue
        x, y, w, h = [int(round(t)) for t in r["r"]]
        for xx in range(max(0, x), min(im.width, x + w)):
            for yy in range(max(0, y), min(im.height, y + h)):
                if (xx, yy) in seen: continue
                seen.add((xx, yy))
                p = im.getpixel((xx, yy)); hh, s, vv = colorsys.rgb_to_hsv(*[c / 255 for c in p]); n += 1
                if vv < 0.2: dark += 1
                if s >= 0.35 and vv >= 0.25:
                    sat += 1; b = bucket(hh); cnt[b] = cnt.get(b, 0) + 1
                    tot[b] = tot.get(b, 0) + 1
    print(key, n, round(100 * sat / n, 1), round(100 * dark / n, 1), {k: round(100 * c / max(1, sat), 1) for k, c in sorted(cnt.items(), key=lambda t: -t[1])})
s = sum(tot.values())
print("ALL", {k: round(100 * c / s, 1) for k, c in sorted(tot.items(), key=lambda t: -t[1])})
