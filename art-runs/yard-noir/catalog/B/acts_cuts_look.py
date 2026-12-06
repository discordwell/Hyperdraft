#!/usr/bin/env python3
"""Art-acts: draw the stage cuts (cuts.ts, read from a JSON dump) back over their plates: occluders yellow, ways cyan."""
import json, sys
from PIL import Image, ImageDraw
cuts = json.load(open(sys.argv[1])); out = sys.argv[2]
RAW = "../../raw/B/"
tiles = []
for key, c in cuts.items():
    im = Image.open(RAW + key.replace("/", ".") + ".png").convert("RGB").resize((800, 450))
    d = ImageDraw.Draw(im)
    for col, polys in (((255, 214, 0), (c.get("occluders") or {}).values()), ((0, 255, 255), (c.get("ways") or {}).values())):
        for p in polys:
            d.line([(x * 800, y * 450) for x, y in p] + [(p[0][0] * 800, p[0][1] * 450)], fill=col, width=3)
    tiles.append(im)
s = Image.new("RGB", (1600, 450 * ((len(tiles) + 1) // 2)))
for i, t in enumerate(tiles):
    s.paste(t, ((i % 2) * 800, (i // 2) * 450))
s.save(out)
