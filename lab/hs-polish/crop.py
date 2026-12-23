"""crop.py <dir> <out.jpg> <from ms> <to ms> <every> <x0,y0,x1,y1 as parts of 1> [cols=6] [w=300]  a part of a film, close"""
import json, sys
from PIL import Image, ImageDraw
d, out, a, b, ev, box = sys.argv[1:7]; cols = int(sys.argv[7]) if len(sys.argv) > 7 else 6; w = int(sys.argv[8]) if len(sys.argv) > 8 else 300
a, b, ev = int(a), int(b), int(ev); x0, y0, x1, y1 = map(float, box.split(",")); F = json.load(open(f"{d}/film.json"))["frames"]; P, last = [], -1e9
for t, f in F:
    if a <= t <= b and t - last >= ev:
        im = Image.open(f"{d}/{f}").convert("RGB"); im = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height))); P.append((t, im.resize((w, round(im.height * w / im.width)), Image.LANCZOS))); last = t
h = P[0][1].height; rows = -(-len(P) // cols); S = Image.new("RGB", (cols * (w + 4), rows * (h + 4)), "white"); D = ImageDraw.Draw(S)
for k, (t, im) in enumerate(P):
    x, y = k % cols * (w + 4), k // cols * (h + 4); S.paste(im, (x, y)); D.rectangle((x, y, x + 34, y + 12), fill="black"); D.text((x + 2, y + 1), str(t - a), fill="white")
S.save(out, quality=82); print(len(P), S.size)
