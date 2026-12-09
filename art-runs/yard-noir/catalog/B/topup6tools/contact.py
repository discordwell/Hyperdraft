#!/usr/bin/env python3
"""contact.py OUT_DIR: top-up 6's contact sheets (story v3, Her Mark).

  story_v3.png  each of the ten pictures as final/B holds it, beside the picture it replaces (the earlier painting a
                repaint was made from, or the retired key's final), labelled with its key and what changed
  in_place.png  the intro's four panels in order, the office with the blotter's prop at its spot, the relic row, and
                the words the client sets on the two intro papers and the witness column, at the client's sizes"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

RUNS = Path(__file__).resolve().parents[3]
FINAL, RAW, REJ, LOOK = RUNS / "final/B", RUNS / "raw/B", RUNS / "rejected/B", RUNS / "looks/topup6"
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
F = ImageFont.truetype("/System/Library/Fonts/Supplemental/Courier New Bold.ttf", 18)
f2 = ImageFont.truetype("/System/Library/Fonts/Supplemental/Courier New.ttf", 15)
BG, INK = (24, 22, 28), (236, 230, 216)

ROWS = [
    ("panel.intro.stove", None, "new: the 1921 stove, a gray-gloved hand holds out the pen"),
    ("panel.intro.desk", FINAL / "panel.intro.four_dollars.webp", "repaint of panel.intro.four_dollars: the bills become the carbon"),
    ("panel.a1.pages", REJ / "panel.a1.pages.a1.png", "repaint: a ruled witness column, even rows"),
    ("panel.a1.hill", REJ / "panel.a1.hill.a2.png", "repaint: the gray glove on the mirror's frame"),
    ("panel.a3.clerk", REJ / "panel.a3.clerk.a2.png", "repaint: the carbon for the bills; Dot's grey tweed sleeve"),
    ("panel.a2.home", REJ / "panel.a2.home.a3.png", "repaint: the coin-sized knot becomes the carbon"),
    ("panel.end.court", REJ / "panel.end.court.a1.png", "repaint: the paper returned across the rail"),
    ("panel.doorstep_home", REJ / "panel.doorstep_home.a3.png", "repaint: the carbon between Dot's hands and Ida's"),
    ("office.prop.blotter", FINAL / "office.prop.dollars.webp", "new, replacing office.prop.dollars"),
    ("relic.float", FINAL / "relic.four_dollars.webp", "new, replacing relic.four_dollars"),
]


def tile(path, w, h):
    im = Image.open(path)
    if im.mode == "RGBA":
        bg = Image.new("RGBA", im.size, (128, 124, 120, 255)); bg.alpha_composite(im); im = bg
    im = im.convert("RGB"); im.thumbnail((w, h), Image.LANCZOS)
    t = Image.new("RGB", (w, h), BG); t.paste(im, ((w - im.width) // 2, (h - im.height) // 2))
    return t


W, H, PAD, LAB = 560, 316, 12, 40
sheet = Image.new("RGB", (2 * W + 3 * PAD, len(ROWS) * (H + LAB + PAD) + PAD), BG)
d = ImageDraw.Draw(sheet)
for i, (key, before, what) in enumerate(ROWS):
    y = PAD + i * (H + LAB + PAD)
    d.text((PAD, y), key, font=F, fill=INK)
    d.text((PAD, y + 20), what, font=f2, fill=(190, 184, 172))
    if before is None:
        d.text((PAD + W // 2 - 40, y + LAB + H // 2), "(new)", font=F, fill=(150, 144, 136))
    else:
        sheet.paste(tile(before, W, H), (PAD, y + LAB))
    sheet.paste(tile(FINAL / f"{key}.webp", W, H), (2 * PAD + W, y + LAB))
sheet.save(out / "story_v3.png")

ip = LOOK / "in_place"
parts = [ip / "intro_four.png", ip / "office_blotter_1440.png", ip / "panel.intro.desk_words_820.png", ip / "panel.intro.stove_words_820.png", ip / "a1_pages_witness_820.png", ip / "relics_row.png"]
ims = [Image.open(p).convert("RGB") for p in parts]
for k, im in enumerate(ims):
    if im.width > 1230:
        ims[k] = im.resize((1230, round(im.height * 1230 / im.width)), Image.LANCZOS)
sheet = Image.new("RGB", (1230 + 2 * PAD, sum(im.height + PAD for im in ims) + PAD), BG)
y = PAD
for im in ims:
    sheet.paste(im, (PAD, y)); y += im.height + PAD
sheet.save(out / "in_place.png")
print(out / "story_v3.png", out / "in_place.png")
