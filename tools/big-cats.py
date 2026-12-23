"""big.py <film dir> <from ms> <to ms> <out.jpg> [every=100] [cols=2] [x0 y0 x1 y1 as parts of the picture]: large pictures of a stretch of a film, with the sounds under them"""
import json, sys
from PIL import Image, ImageDraw, ImageFont
d, a, b, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
every = int(sys.argv[5]) if len(sys.argv) > 5 else 100; cols = int(sys.argv[6]) if len(sys.argv) > 6 else 2
crop = [float(x) for x in sys.argv[7:11]] if len(sys.argv) > 10 else None
F = json.load(open(f"{d}/film.json")); font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
pick, last = [], -1e9
for t, f in F["frames"]:
    if a <= t < b and t - last >= every: pick.append((t, f)); last = t
ims = []
for t, f in pick:
    im = Image.open(f"{d}/{f}").convert("RGB")
    if crop: im = im.crop((int(crop[0]*im.width), int(crop[1]*im.height), int(crop[2]*im.width), int(crop[3]*im.height)))
    ims.append(im)
w, h = ims[0].size; rows = -(-len(ims) // cols); S = Image.new("RGB", (cols * (w + 6), rows * (h + 22)), "white"); D = ImageDraw.Draw(S)
for i, ((t, f), im) in enumerate(zip(pick, ims)):
    x, y = (i % cols) * (w + 6), (i // cols) * (h + 22); S.paste(im, (x, y)); u = pick[i + 1][0] if i + 1 < len(pick) else b
    D.text((x + 2, y + h + 2), f"{t:.0f}  " + " ".join(s["name"] for s in F["sounds"] if t <= s["ms"] < u), fill="#900", font=font)
S.save(out, quality=82); print(out, S.size, len(ims))
