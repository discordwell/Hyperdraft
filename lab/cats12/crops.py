"""crops.py <film dir> <mark n> <from ms> <to ms> <x,y,w,h in parts of 1000> <out> [every nth] [zoom]"""
import json, sys
from PIL import Image, ImageDraw
d, n, a, b, box, out = sys.argv[1:7]; every = int(sys.argv[7]) if len(sys.argv) > 7 else 1; zoom = float(sys.argv[8]) if len(sys.argv) > 8 else 1
f = json.load(open(f"{d}/film.json")); t = f["marks"][int(n)]["ms"]; x, y, w, h = [float(v) / 1000 for v in box.split(",")]
fr = [(ms - t, p) for ms, p in f["frames"] if int(a) <= ms - t <= int(b)][::every]; ims = []
for ms, p in fr:
    im = Image.open(f"{d}/{p}"); W, H = im.size; c = im.crop((int(x*W), int(y*H), int((x+w)*W), int((y+h)*H))); c = c.resize((int(c.width*zoom), int(c.height*zoom))); ImageDraw.Draw(c).text((3, 3), str(ms), fill="white"); ims.append(c)
cols = max(1, 1700 // (ims[0].width + 4)); rows = -(-len(ims) // cols)
s = Image.new("RGB", (cols * (ims[0].width + 4), rows * (ims[0].height + 4)))
for i, c in enumerate(ims): s.paste(c, ((i % cols) * (c.width + 4), (i // cols) * (c.height + 4)))
s.save(out); print(len(ims), s.size)
