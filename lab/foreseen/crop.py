"""crop.py <film dir> <mark no or label part> x y w h (of 0..1) [cols=6] [width=300] [from ms] [to ms] out: the pictures of a mark, one part of the board, larger."""
import json, sys
from PIL import Image, ImageChops, ImageDraw
d, mark, *r = sys.argv[1:]; x, y, w, h = map(float, r[:4]); cols, width, a, b = int(r[4]), int(r[5]), int(r[6]), int(r[7]); out = r[8]
F = json.load(open(f"{d}/film.json")); M = F["marks"]
m = M[int(mark)] if mark.isdigit() else next(m for m in M if mark in m["say"])
ims, last = [], None
for t, f in F["frames"]:
    if not m["ms"] + a <= t <= m["ms"] + b: continue
    im = Image.open(f"{d}/{f}").convert("RGB"); W, H = im.size; c = im.crop((int(x * W), int(y * H), int((x + w) * W), int((y + h) * H)))
    s = c.resize((c.width // 3 + 1, c.height // 3 + 1)).convert("L")
    if last is not None and max(ImageChops.difference(s, last).getextrema()) < 16: continue
    last = s; ims.append((t - m["ms"], c))
hh = round(width * ims[0][1].height / ims[0][1].width); rows = -(-len(ims) // cols); S = Image.new("RGB", (cols * (width + 4), rows * (hh + 16)), "white"); D = ImageDraw.Draw(S)
for k, (t, c) in enumerate(ims):
    X, Y = (k % cols) * (width + 4), (k // cols) * (hh + 16); S.paste(c.resize((width, hh)), (X, Y + 14)); D.text((X + 2, Y), f"{t:.0f}", fill="black")
S.save(out); print(m["say"], len(ims), Image.open(f"{d}/{F['frames'][0][1]}").size)
