#!/usr/bin/env python3
"""Art-hub: the hub pictures in place, from the finals and the manifest's `hub`, as the design's screens would draw them.

  hub_look.py FINALS OUT_DIR

Writes map_pins.png (Act 1's map: districts drawn back, Act 1's hazed districts dimmed, every Act 1 pin in a brass
ring with its case's plate, the buildings' outlines), map_acts.png (each act's lights over the map darkened in code),
office_acts.png (each act's office: window view behind the keyed panes, a visitor on the glass, the arrivals, Augie
standing in it), office_hotspots.png (the twelve things drawn back), shops.png (each shop with its host behind the
counter and the wares laid on it), intro.png (the opening in sequence), district_flats.png and district_narrows.png
(the stations on the district plates).
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

F = Path(sys.argv[1])
OUT = Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
M = json.loads((F / "manifest.json").read_text())
HUB = M["hub"]
W, H = 1440, 900


def img(stem):
    for ext in ("webp", "png"):
        p = F / f"{stem}.{ext}"
        if p.exists():
            return Image.open(p).convert("RGBA")
    raise SystemExit(f"no final {stem}")


def poly_px(p, w, h):
    return [(x * w, y * h) for x, y in p]


# --- the map with Act 1's pins -----------------------------------------------------------------------------------
mp = HUB["map/harrow"]
base = img("map.harrow").resize((W, H), Image.LANCZOS)
act1_open = {"flats", "narrows"}
dim = Image.new("L", (W, H), 0)
dd = ImageDraw.Draw(dim)
for did, p in mp["districts"].items():
    if did not in act1_open:
        dd.polygon(poly_px(p, W, H), fill=255)
dd.polygon(poly_px(mp["partial"]["act1_crown_hill_gate"], W, H), fill=0)
hazed = ImageEnhance.Brightness(ImageEnhance.Color(base).enhance(0.35)).enhance(0.55)
m1 = base.copy()
m1.paste(hazed, (0, 0), dim.filter(ImageFilter.GaussianBlur(3)))
d = ImageDraw.Draw(m1)
for did, p in mp["districts"].items():
    d.line(poly_px(p + p[:1], W, H), fill=(255, 245, 200, 200), width=2)
for bid, p in mp["buildings"].items():
    d.line(poly_px(p + p[:1], W, H), fill=(214, 178, 76, 255), width=2)
R = 21
seen = {}
for case, w in mp["where"].items():
    x, y = w["spot"][0] * W, w["spot"][1] * H
    key = (round(x / 44), round(y / 44))
    k = seen.get(key, 0)
    seen[key] = k + 1
    x += k * 30
    try:
        pic = img(f"bg.case.{case}")
    except SystemExit:
        pic = img(f"bg.district.{w['district']}")
    s = min(pic.size)
    pic = pic.crop(((pic.width - s) // 2, int(pic.height * 0.05), (pic.width + s) // 2, int(pic.height * 0.05) + s)).resize((2 * R, 2 * R), Image.LANCZOS)
    mask = Image.new("L", (2 * R, 2 * R), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, 2 * R - 1, 2 * R - 1], fill=255)
    m1.paste(pic, (int(x - R), int(y - R)), mask)
    d.ellipse([x - R, y - R, x + R, y + R], outline=(201, 162, 60, 255), width=4)
    d.rectangle([x - 16, y + R + 2, x + 16, y + R + 14], fill=(239, 230, 210, 255))
m1.convert("RGB").save(OUT / "map_pins.png")

# --- each act's lights over the map, darkened in code ------------------------------------------------------------
rows = []
for act in (1, 2, 3):
    a = np.asarray(img("map.harrow").convert("RGB"), dtype=np.float32) / 255
    night = Image.fromarray((np.clip(a * np.array([0.38, 0.42, 0.62]), 0, 1) * 255).astype(np.uint8)).convert("RGBA")
    night.alpha_composite(img(f"map.lights.{act}"))
    rows.append(night.resize((960, 600), Image.LANCZOS))
sheet = Image.new("RGB", (960, 1800))
for i, r in enumerate(rows):
    sheet.paste(r.convert("RGB"), (0, i * 600))
sheet.save(OUT / "map_acts.png")

# --- the office by act, with Augie in it ----------------------------------------------------------------------------
off = HUB["office/base"]
ob = img("office.base")
OW, OH = ob.size
augie = img("char.augie.look")
ch = M["characters"]["augie"]


def office(act, visitor, props):
    c = Image.new("RGBA", (OW, OH), (0, 0, 0, 255))
    wx, wy, ww, wh = off["window"]
    view = img(f"office.window.{act}").resize((round(ww * OW), round(wh * OH)), Image.LANCZOS)
    c.alpha_composite(view, (round(wx * OW), round(wy * OH)))
    c.alpha_composite(ob)
    gx, gy, gw, gh = off["doorGlass"]
    if visitor:
        c.alpha_composite(img(f"office.glass.{visitor}").resize((round(gw * OW), round(gh * OH))), (round(gx * OW), round(gy * OH)))
    for p in props:
        sp = off["props"][p]
        pr = img(f"office.prop.{p}")
        h = round(sp["height"] * OH)
        pr = pr.resize((max(1, round(pr.width * h / pr.height)), h), Image.LANCZOS)
        c.alpha_composite(pr, (round(sp["at"][0] * OW - pr.width / 2), round(sp["at"][1] * OH - h / 2)))
    # Augie standing by the cot, watching the window: his idle's height a share of the picture chosen to stand him
    # at the cot's depth (feet on the floor under its foot).
    fh = 0.72 * OH
    s = fh / (ch["baseline"] - 0)
    a = augie.resize((round(augie.width * s), round(augie.height * s)), Image.LANCZOS)
    c.alpha_composite(a, (round(0.83 * OW - ch["anchor"] * s), round(0.95 * OH - ch["baseline"] * s)))
    return c.convert("RGB").resize((W, H), Image.LANCZOS)


acts = [office(1, "ida", ["dollars", "note"]), office(2, "tuesday", ["tag"]), office(3, "kowalczyk", ["paper", "chalk"])]
sheet = Image.new("RGB", (W, 3 * H))
for i, o in enumerate(acts):
    sheet.paste(o, (0, i * H))
sheet.save(OUT / "office_acts.png")
oh = acts[0].copy()
d = ImageDraw.Draw(oh)
for name, p in off["hotspots"].items():
    d.line(poly_px(p + p[:1], W, H), fill=(255, 230, 0), width=3)
    d.text((p[0][0] * W + 4, p[0][1] * H + 2), name, fill=(255, 255, 0))
d.line(poly_px(off["wallMap"] + off["wallMap"][:1], W, H), fill=(0, 255, 255), width=2)
oh.save(OUT / "office_hotspots.png")

# --- the shops --------------------------------------------------------------------------------------------------
cards = sorted(F.glob("card.*.webp"))[:6]
relics = sorted(F.glob("relic.*.webp"))[:3]
shops = []
for key, stem in (("shop/pawnshop", "shop.pawnshop"), ("shop/gilded_bell", "shop.gilded_bell")):
    sp = HUB[key]
    pic = img(stem).resize((W, round(W * 941 / 1672)), Image.LANCZOS)
    PW, PH = pic.size
    c = pic.copy()
    host = sp["host"]
    pe = M["people"][host["person"]]
    fig = img(f"person.{host['person']}")
    s = host["height"] * PH / pe["baseline"]
    f2 = fig.resize((round(fig.width * s), round(fig.height * s)), Image.LANCZOS)
    c.alpha_composite(f2, (round(host["x"] * PW - pe["anchor"] * s), round(host["feet"] * PH - pe["baseline"] * s)))
    # the counter drawn back over the host, as the client draws its polygon from the shop picture
    mask = Image.new("L", (PW, PH), 0)
    ImageDraw.Draw(mask).polygon(poly_px(sp["counter"], PW, PH), fill=255)
    c.paste(pic, (0, 0), mask)
    top = sp["top"]
    x0, y0 = top[0][0] * PW, top[0][1] * PH
    x1 = top[1][0] * PW
    cw = (x1 - x0) * 0.62 / 3 - 12
    for i, cp in enumerate(cards):
        ci = Image.open(cp).convert("RGBA")
        ci = ci.resize((round(cw), round(cw * ci.height / ci.width)), Image.LANCZOS)
        c.alpha_composite(ci, (round(x0 + 12 + (i % 3) * (cw + 12)), round(y0 + (i // 3) * (ci.height + 10) + 6)))
    for i, rp in enumerate(relics):
        ri = Image.open(rp).convert("RGBA").resize((64, 64), Image.LANCZOS)
        c.alpha_composite(ri, (round(x0 + 3 * (cw + 12) + 40 + i * 84), round(y0 + 20)))
    d = ImageDraw.Draw(c)
    d.line(poly_px(sp["removal"] + sp["removal"][:1], PW, PH), fill=(255, 230, 0), width=3)
    shops.append(c.convert("RGB"))
sheet = Image.new("RGB", (W, sum(s.height for s in shops)))
y = 0
for s_ in shops:
    sheet.paste(s_, (0, y))
    y += s_.height
sheet.save(OUT / "shops.png")

# --- the opening in sequence --------------------------------------------------------------------------------------
fr = ImageEnhance.Color(img("bg.case.somebodys_been_in_her_room")).enhance(0.15).resize((800, 450))
black = Image.new("RGBA", (800, 450), (14, 12, 16, 255))
frames = [fr, black] + [img(f"panel.intro.{p}").resize((800, 450), Image.LANCZOS) for p in ("city", "four_dollars", "dot", "stairs")]
sheet = Image.new("RGB", (1610, 1370), (30, 30, 30))
for i, f in enumerate(frames):
    sheet.paste(f.convert("RGB"), ((i % 2) * 810, (i // 2) * 460))
sheet.save(OUT / "intro.png")

# --- the district views with their stations -----------------------------------------------------------------------
st = HUB["map/harrow"]["stations"]
for district, stations in (("flats", [("person", "ida", "smoke_over_tar_street"), ("person", "vendor", "ninth_street_shakedown"), ("building", "shop.pawnshop", None), ("building", "office.base", None)]), ("narrows", [("person", "doc", "a_clean_pair_of_hands"), ("building", "shop.gilded_bell", None)])):
    pl = img(f"bg.district.{district}").resize((W, round(W * 941 / 1672)), Image.LANCZOS)
    PW, PH = pl.size
    for i, (kind, who, case) in enumerate(stations):
        x = st["x"][i + 1] * PW
        feet = st["feet"] * PH
        vw, vh = st["vignette"][0] * PW, st["vignette"][1] * PH * 1.5
        src = img(f"bg.case.{case}") if case else img(who)
        v = src.resize((round(vw), round(vh)), Image.LANCZOS)
        mask = Image.new("L", v.size, 0)
        md = ImageDraw.Draw(mask)
        md.rounded_rectangle([0, 0, v.width - 1, v.height - 1], radius=v.width // 2 if kind == "person" else 6, fill=255)
        md.rectangle([0, v.height // 2, v.width - 1, v.height - 1], fill=255)
        pl.paste(v, (round(x - vw / 2), round(feet - vh)), mask)
        if kind == "person":
            pe = M["people"][who]
            fig = img(f"person.{who}")
            s = st["figureHeight"] * PH / pe["baseline"]
            f2 = fig.resize((round(fig.width * s), round(fig.height * s)), Image.LANCZOS)
            pl.alpha_composite(f2, (round(x + vw / 2 + 6 - pe["anchor"] * s * 0.2), round(feet - pe["baseline"] * s)))
    pl.convert("RGB").save(OUT / f"district_{district}.png")
print("written", sorted(p.name for p in OUT.iterdir()))
