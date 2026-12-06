"""Measures the interface's colour in each mock: the photograph taken with the art hidden (tools/ui-only-*.png, the
stage and card pictures and the head crops replaced by flat grey 808080, which is left out; sampled without smoothing so no blended colour is made). Of the interface's pixels, reports the
share that is saturated (S >= 0.35 and V >= 0.25) in each hue band, the share near black (V < 0.2), and the
saturated pixels' split by hue. Writes ../palette.json.

    python3 art-runs/yard-noir/review/ui-v2/glyphs/tools/palette.py
"""
import colorsys
import json
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
BANDS = [("red", 345, 15), ("orange", 15, 40), ("yellow", 40, 70), ("green", 70, 170), ("blue/slate", 170, 260), ("purple/magenta", 260, 345)]


def band(h):
    for name, a, b in BANDS:
        if (a <= h < b) if a < b else (h >= a or h < b):
            return name
    return "red"


def measure(im):
    px = list(im.get_flattened_data()) if hasattr(im, "get_flattened_data") else list(im.getdata())
    ui = [p for p in px if not all(abs(c - 128) <= 6 for c in p)]
    n = len(ui)
    sat = {name: 0 for name, _, _ in BANDS}
    black = 0
    for r, g, b in ui:
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if v < 0.2:
            black += 1
        elif s >= 0.35 and v >= 0.25:
            sat[band(h * 360)] += 1
    total_sat = sum(sat.values())
    return {
        "interfacePixels": n,
        "saturatedShareOfInterface": round(total_sat / n, 3),
        "nearBlackShareOfInterface": round(black / n, 3),
        "saturatedByHue": {k: round(v / total_sat, 3) for k, v in sat.items()},
    }


out = {}
for f in sorted(HERE.glob("ui-only-*.png")):
    im = Image.open(f).convert("RGB")
    # 1440 by 900: the run bar ends at 36 and the table starts at 662.
    out[f.stem.replace("ui-only-", "")] = {
        "whole": measure(im.resize((720, 450), Image.NEAREST)),
        "stage overlay (chips, plates, case band)": measure(im.crop((0, 36, 1440, 662)).resize((720, 313), Image.NEAREST)),
        "table (hand, energy, clip, END TURN)": measure(im.crop((0, 662, 1440, 900)).resize((720, 119), Image.NEAREST)),
    }
(HERE.parent / "palette.json").write_text(json.dumps(out, indent=1))
for k, parts in out.items():
    for part, v in parts.items():
        hue = ", ".join(f"{a} {b:.0%}" for a, b in v["saturatedByHue"].items() if b >= 0.005)
        print(f"{k:24} {part[:14]:14} saturated {v['saturatedShareOfInterface']:.0%}, near-black {v['nearBlackShareOfInterface']:.0%}; by hue: {hue}")
