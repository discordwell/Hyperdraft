# strip.py <film dir> <out> <from ms> <to ms> <every ms> <cols> [x y w h crop]  : pictures of a film after its last mark
import json, sys
from PIL import Image, ImageDraw
d, out, a, b, every, cols = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7]); crop = [float(v) for v in sys.argv[7:11]]
F = json.load(open(d + "/film.json")); t0 = F["marks"][-1]["ms"]; ims = []
for t in range(a, b, every):
    f = [x for x in F["frames"] if x[0] - t0 <= t]
    if not f: continue
    if ims and ims[-1][1] == f[-1][1]: continue
    ims.append((t, f[-1][1]))
pics = []
for t, f in ims:
    i = Image.open(d + "/" + f).convert("RGB")
    if crop: i = i.crop((int(crop[0]*i.width), int(crop[1]*i.height), int((crop[0]+crop[2])*i.width), int((crop[1]+crop[3])*i.height)))
    ImageDraw.Draw(i).text((4, 4), str(t), fill="yellow"); pics.append(i)
w, h = pics[0].size; rows = -(-len(pics) // cols); s = Image.new("RGB", (w * cols, h * rows))
for n, i in enumerate(pics): s.paste(i, (n % cols * w, n // cols * h))
if s.width > 1800: s = s.resize((1800, int(s.height * 1800 / s.width)))
s.save(out); print(s.size, len(pics))
