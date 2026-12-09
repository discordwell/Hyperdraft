#!/usr/bin/env python3
"""inplace.py OUT_DIR: this run's pictures as the client shows them.

- the blotter's prop on the office painting (final/B/office.base.webp) at the manifest's spot (hubspots.ts props.blotter:
  centred at `at`, `height` a share of the office's height, the width from the final's own aspect, as Office.tsx Prop
  draws it), the office at 1440 x 900, with a 3x crop of the desk;
- the relic at the sizes the client draws relics (64 and 128 px squares) beside its neighbours in the relic row;
- each panel at the width the client gives a panel (min(1100 px, 80% of the window)): 820 and 1100 px."""
import json
import sys
from pathlib import Path
from PIL import Image

RUNS = Path(__file__).resolve().parents[3]
FINAL = RUNS / "final" / "B"
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)

man = json.loads((FINAL / "manifest.json").read_text())
office = Image.open(FINAL / "office.base.webp").convert("RGBA")
W, H = office.size
spot = man["hub"]["office/base"]["props"]["blotter"]
prop = Image.open(FINAL / "office.prop.blotter.webp").convert("RGBA")
h = round(spot["height"] * H); w = round(h * prop.width / prop.height)
x = round(spot["at"][0] * W - w / 2); y = round(spot["at"][1] * H - h / 2)
office.alpha_composite(prop.resize((w, h), Image.LANCZOS), (x, y))
office.convert("RGB").resize((1440, 900), Image.LANCZOS).save(out / "office_blotter_1440.png")
box = (x - 3 * w // 2, y - 3 * h // 2, x + 5 * w // 2, y + 5 * h // 2)
crop = office.crop(box).convert("RGB")
crop.resize((crop.width * 3 // 2, crop.height * 3 // 2), Image.LANCZOS).save(out / "office_blotter_crop.png")
print("prop", w, "x", h, "at", x, y, "on", W, "x", H)

row = Image.new("RGB", (8 + 4 * 136, 8 + 136 + 72), (232, 224, 208))
for i, f in enumerate(["relic.float", "relic.retainer", "relic.four_dollars", "relic.calling_card"]):
    p = FINAL / f"{f}.webp"
    if not p.exists():
        continue
    r = Image.open(p).convert("RGBA")
    for size, top in ((128, 8), (64, 8 + 136)):
        t = r.resize((size, size), Image.LANCZOS)
        row.paste(t, (8 + i * 136, top), t)
row.save(out / "relics_row.png")

for f in ["panel.intro.city", "panel.intro.desk", "panel.intro.dot", "panel.intro.stove", "panel.a1.pages", "panel.a1.hill", "panel.a3.clerk", "panel.a2.home", "panel.end.court", "panel.doorstep_home"]:
    im = Image.open(FINAL / f"{f}.webp").convert("RGB")
    for wd in (820, 1100):
        im.resize((wd, round(im.height * wd / im.width)), Image.LANCZOS).save(out / f"{f}_{wd}.png")
print("done")
