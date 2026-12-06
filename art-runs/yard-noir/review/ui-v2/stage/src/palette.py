"""Share of saturated pixels by hue in the interface alone.

Each page is photographed twice with every painting hidden (`#ui-black`,
`#ui-white`): once on black, once on white. A pixel that is the same in both
is opaque interface; the rest (the painting's place, and see-through
gradients) is left out. Saturated means HSV saturation of at least 0.35 and
value of at least 0.25. Prints, per page, the share of the screen that is
opaque interface, the share of it that is saturated, the share near black,
and the hue split of the saturated pixels.
"""
import colorsys, sys, json
from PIL import Image

BINS = [("red", 345, 15), ("orange", 15, 40), ("yellow", 40, 70), ("green", 70, 165), ("blue", 165, 260), ("violet", 260, 345)]


def binof(h):
    for name, a, b in BINS:
        if (a > b and (h >= a or h < b)) or (a <= h < b):
            return name


res = {}
for black in sys.argv[1:]:
    white = black.replace("-ui-black", "-ui-white")
    A = Image.open(black).convert("RGB").resize((720, 450)).get_flattened_data()
    B = Image.open(white).convert("RGB").resize((720, 450)).get_flattened_data()
    ui = sat = dark = 0
    counts = {n: 0 for n, _, _ in BINS}
    for (r, g, b), (r2, g2, b2) in zip(A, B):
        if abs(r - r2) + abs(g - g2) + abs(b - b2) > 24:
            continue
        ui += 1
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if v < 0.2:
            dark += 1
        if s >= 0.35 and v >= 0.25:
            sat += 1
            counts[binof(h * 360)] += 1
    name = black.split("/")[-1].replace("-ui-black.png", "")
    res[name] = {"ui_share_of_screen": round(ui / len(A), 3), "saturated_share": round(sat / ui, 3), "near_black_share": round(dark / ui, 3),
                 "by_hue": {k: round(c / sat, 3) for k, c in counts.items() if sat}}
print(json.dumps(res, indent=1))
