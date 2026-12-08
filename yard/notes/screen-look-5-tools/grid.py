# Grids of frames for looking: each frame's 1440x900 photograph at 800x500, two by two, its id and tags written over
# it. Usage: python3 grid.py <out dir> <prefix> <frame id>... (ids as in frames.jsonl; shots from gfx/out/shots).
import json, sys, os
from PIL import Image, ImageDraw, ImageFont
Y = os.path.dirname(os.path.abspath(__file__)) + "/../.."
SHOTS = os.environ.get("SHOTS", f"{Y}/packages/client/gfx/out/shots/")
tags = {}
for fn in (f"{Y}/loops/frames.jsonl", f"{Y}/packages/client/gfx/out/client-frames.jsonl"):
    if os.path.exists(fn):
        for l in open(fn):
            if l.strip():
                f = json.loads(l); tags[f["id"]] = [t for t in f["tags"] if not t.startswith(("hand:", "drunk:0"))]
out, prefix, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(out, exist_ok=True)
font = ImageFont.truetype("/System/Library/Fonts/Menlo.ttc", 15)
for n in range(0, len(ids), 4):
    im = Image.new("RGB", (1600, 1000), (20, 20, 20)); d = ImageDraw.Draw(im)
    for k, i in enumerate(ids[n:n + 4]):
        p = SHOTS + i.replace("/", "__") + "@1440x900.png"
        if not os.path.exists(p): p = SHOTS + i.replace("/", "__").replace("@", "__") + "@1440x900.png"
        x, y = (k % 2) * 800, (k // 2) * 500
        if os.path.exists(p): im.paste(Image.open(p).convert("RGB").resize((800, 500)), (x, y))
        lab = f"{i}  {' '.join(tags.get(i, []))}"
        d.rectangle([x, y, x + 800, y + 18], fill=(0, 0, 0)); d.text((x + 3, y + 1), lab[:95], fill=(255, 255, 0), font=font)
    im.save(f"{out}/{prefix}-{n // 4 + 1}.png")
    print(f"{out}/{prefix}-{n // 4 + 1}.png")
