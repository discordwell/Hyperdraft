"""Colour measure of the interface: each mock photographed with its art hidden (flat #808080),
then every non-grey pixel classified by hue and by its nearest skin-B token. Writes palette.json."""
import json, sys, colorsys
from pathlib import Path
from PIL import Image
out = Path(__file__).resolve().parent.parent
TOKENS = {"RED": "#D2312B", "YELLOW": "#F2D03C", "CREAM": "#F3ECDA", "PAPER": "#F6F1E3", "CHARCOAL": "#26272B",
          "INK": "#1D1A19", "SLATE": "#3E5268", "SLATE_DARK": "#253140", "DEEP_RED": "#7E2420"}
TOK = {k: tuple(int(v[i:i + 2], 16) for i in (1, 3, 5)) for k, v in TOKENS.items()}
def hue_bucket(h):
    d = h * 360
    if d >= 345 or d < 15: return "red"
    if d < 45: return "orange"
    if d < 70: return "yellow"
    if d < 170: return "green"
    if d < 260: return "blue-slate"
    return "purple"
res, pooled = {}, None
for f in sorted((out / "measure").glob("*.png")):
    im = Image.open(f).convert("RGB"); W, H = im.size
    u = max(0.8, min(W / 1440, H / 900)); runH = round(36 * u); tableH = round(240 * u)
    stats = {"all": {}, "stage": {}}
    for zone in stats:
        n = black = sat = near = 0; hues = {}; toks = {}
        y0, y1 = (0, H) if zone == "all" else (runH, H - tableH)
        px = im.load()
        for y in range(y0, y1, 2):
            for x in range(0, W, 2):
                r, g, b = px[x, y]
                if abs(r - 128) < 7 and abs(g - 128) < 7 and abs(b - 128) < 7: continue
                n += 1
                h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
                if v < 0.2: black += 1
                if s >= 0.35 and v >= 0.25:
                    sat += 1; k = hue_bucket(h); hues[k] = hues.get(k, 0) + 1
                d, t = min(((r - c[0]) ** 2 + (g - c[1]) ** 2 + (b - c[2]) ** 2, k) for k, c in TOK.items())
                toks[t] = toks.get(t, 0) + 1
                if d <= 40 ** 2: near += 1
        stats[zone] = {"pixels": n * 4, "nearBlack": round(black / n, 3), "saturated": round(sat / n, 3),
                       "saturatedByHue": {k: round(v / sat, 3) for k, v in sorted(hues.items(), key=lambda kv: -kv[1])} if sat else {},
                       "withinTokenDistance40": round(near / n, 3),
                       "nearestToken": {k: round(v / n, 3) for k, v in sorted(toks.items(), key=lambda kv: -kv[1])}}
    res[f.stem] = stats
    print(f.stem, "all:", stats["all"]["nearBlack"], stats["all"]["saturatedByHue"], "token40:", stats["all"]["withinTokenDistance40"], "| stage:", stats["stage"]["saturatedByHue"])
(out / "palette.json").write_text(json.dumps(res, indent=1))
