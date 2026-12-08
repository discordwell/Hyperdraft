#!/usr/bin/env python3
"""Draft-1's composed screens (T6, The Buried Sun): built from the generated pictures and the drawn parts.

  python3 compose.py     writes ../screens/<screen>.<W>x<H>.png and ../screens/screens.json (words at rest, placements)

Screens, each at 1440x900 and 1024x768:
  fight_fell     Act 1 in the Fell: Wren, a risen stone, a lampstone set down, an arrival unread past the light
  fight_salt     Act 2 in the Salt: Wren, a salt-eel, a salt wall built, the brine's light
  fight_noon     Act 3 in the Noon Hall: Wren, one of the heat-hungry, Stowe before the cage; no shadows anywhere
  cross_section  the run: Act 1's layer beside the well, the house at its top, Wren's tunnels, what the light shows
  home           the Hanging House in the well: bunk, forge, counter, the things raised and the room for more
"""
import json
import math
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from print_kit import (INK, SS, Plate, bar, button, card, card_back, chip, glyph, load_sprite, rgb, stamp, stand,  # noqa: E402
                       star)
from places import ACTS, cage, chamber, cottage, crystal, lampstone, night_sky, strata, turf  # noqa: E402

HERE = Path(__file__).resolve().parent.parent
SPR, RAW, OUT = HERE / "sprites", HERE / "raw", HERE / "screens"
SIZES = [(1440, 900), (1024, 768)]
missing = set()


def sprite(name, height):
    path = SPR / f"{name}.png"
    if not path.exists():
        missing.add(name)
        im = Image.new("RGBA", (int(height * 0.45), int(height)), rgb("lilac", 160))
        return im
    return load_sprite(path, height)


def art(name):
    path = RAW / f"{name}.png"
    if not path.exists():
        missing.add(name)
        return None
    return Image.open(path).convert("RGB")


HAND = [  # (picture, name, cost, rarity, (glyph, number)); Slate Prop has no picture: drawn in code and listed
    ("card.lampstone", "Lampstone", 1, "common", ("lit", 2)),
    ("card.bluesilver_pick", "Bluesilver Pick", 1, "uncommon", ("strike", 6)),
    (None, "Slate Prop", 1, "common", ("guard", 5)),
    ("card.salt_wall", "Salt Wall", 2, "uncommon", ("guard", 9)),
    ("card.roots_edge", "Roots Edge", 2, "rare", ("strike", 14)),
]


def top_bar(pl, W, s, place, depth):
    h = 50 * s
    pl.poly([(-4, -4), (W + 4, -4), (W + 4, h), (-4, h)], "paper", width=2.4, offset=(0, 0), jitter=0)
    x = 18 * s
    for g, label in (("health", "38/50"), ("bread", "3"), ("ore", "5"), ("coin", "42")):
        glyph(pl, g, x, 10 * s, 30 * s)
        pl.text((x + 36 * s, h / 2 + 1 * s), label, 21 * s, "key", "gill-bold", "lm")
        x += 36 * s + pl.text_w(label, 21 * s) + 26 * s
    x += 10 * s
    for relic in ("relic.moss_lamp", "relic.shell_pearl"):
        sp = sprite(relic, 34 * s)
        pl.paste(sp, (x, (h - sp.height) / 2))
        x += sp.width + 12 * s
    glyph(pl, "splinter", x + 6 * s, 8 * s, 34 * s)
    pl.text((W - 18 * s, h / 2 + 1 * s), f"{place}  ·  depth {depth}", 21 * s, "key", "rock", "rm")
    return h


def hand_row(pl, W, H, s):
    w = 148 * s
    gap = 14 * s
    total = 5 * w + 4 * gap
    x0 = (W - total) / 2
    y = H - 1.4 * w - 14 * s
    for k, (a, name, cost, rarity, line) in enumerate(HAND):
        tilt = (k - 2) * -1.6
        dy = abs(k - 2) * 5 * s
        card(pl, x0 + k * (w + gap), y + dy, w, art(a) if a else None, name, cost, rarity, line, s, tilt)
    # the draw pile and the discard, as stacks of printed backs with their counts
    bw = 74 * s
    for i in range(3):
        card_back(pl, 26 * s + i * 3 * s, H - 1.4 * bw - 22 * s - i * 3 * s, bw, s)
    pl.rrect((26 * s + bw / 2 - 18 * s, H - 1.4 * bw - 56 * s, 26 * s + bw / 2 + 22 * s, H - 1.4 * bw - 30 * s), 10 * s, "paper", width=1.6 * s, offset=(0, 0))
    pl.text((26 * s + bw / 2 + 2 * s, H - 1.4 * bw - 42 * s), "12", 18 * s, "key", "gill-bold", "mm")
    for i in range(2):
        card_back(pl, W - 26 * s - bw - i * 3 * s, H - 1.4 * bw - 22 * s - i * 3 * s, bw, s)
    pl.rrect((W - 26 * s - bw / 2 - 22 * s, H - 1.4 * bw - 56 * s, W - 26 * s - bw / 2 + 16 * s, H - 1.4 * bw - 30 * s), 10 * s, "paper", width=1.6 * s, offset=(0, 0))
    pl.text((W - 26 * s - bw / 2 - 3 * s, H - 1.4 * bw - 42 * s), "3", 18 * s, "key", "gill-bold", "mm")
    button(pl, W - 26 * s - bw / 2 - 30 * s, y - 70 * s, "End turn", s)
    return y


def fight(act, W, H, bare=False):
    s = min(W / 1440, H / 900)
    fs = H / 900
    a = ACTS[act]
    pl = Plate(W, H, ground=a["bands"][0], seed=act * 7)
    strata(pl, act, 0, W, 50 * s, H, n=7)
    if act == 1:
        night_sky(pl, 0, W, 50 * s, 0.17 * H)
        turf(pl, 0, W, 0.17 * H)
    floor_y = 0.655 * H
    wx = 0.2 * W
    if act == 1:
        light = (wx + 0.13 * W, floor_y, 0.15 * W)
    elif act == 2:
        light = (0.43 * W, floor_y + 18 * fs, 0.13 * W)
    else:
        light = None
    chamber(pl, act, -30, 0.25 * H, W + 30, 0.8 * H, floor_y, light)
    if act == 3:  # the caged sun at the back of the hall, behind Stowe
        cage(pl, 0.82 * W, 0.29 * H, floor_y - 6 * fs, 0.2 * W)
    if act == 2:  # the brine pool: the Salt's own light, on the floor
        pl.ellipse((0.36 * W, floor_y + 4 * fs, 0.5 * W, floor_y + 30 * fs), "cyan", width=2.4, offset=(0, 0))
        pl.ellipse((0.38 * W, floor_y + 9 * fs, 0.48 * W, floor_y + 24 * fs), "brine", key=None, offset=(0, 0))
    if act == 2:  # the old sea, kept in the salt: crust lenses and a coiled shell in the floors above
        for cx, cy, r in ((0.12, 0.12, 60), (0.55, 0.1, 80), (0.86, 0.15, 50)):
            pl.ellipse((cx * W - r * s, cy * H, cx * W + r * s, cy * H + 22 * s), "seaglass", width=2, offset=(1, 0.6))
        sx, sy = 0.33 * W, 0.135 * H
        pts = [(sx + 3.2 * t * s * math.cos(t), sy + 3.2 * t * s * math.sin(t) * 0.8) for t in [k * 0.25 for k in range(48)]]
        pl.line(pts, "lilac", 4 * s)
    feet = floor_y + 8 * fs
    shadow = a["shadow"]
    placed = []
    pl.figmask = Image.new("L", (W, H), 0)
    if bare:
        return pl, placed

    def put(name, cx, height, intent=None, unlit=False, hp=None, chips=(), fill="lilac", guard=0, tint=None):
        sp = sprite(name, height * fs)
        if tint:
            px = sp.load()
            tinted = Image.new("RGBA", sp.size, rgb(tint))
            tinted.putalpha(sp.getchannel("A").point(lambda v: int(v * 0.88)))
            sp = tinted
        stand(pl, sp, cx, feet, shadow)
        if not tint:  # an unread arrival is meant to read only as a shape in the dark; the outline measure skips it
            pl.figmask.paste(sp.getchannel("A"), (round(cx - sp.width / 2), round(feet - sp.height + 4)), sp.getchannel("A"))
        placed.append({"who": name, "cx": round(cx), "feet": round(feet), "h": sp.height, "w": sp.width})
        top = feet - sp.height
        if intent or unlit:
            stamp(pl, cx, top - 54 * s, *(intent or ("hidden", "")), s=s, unlit=unlit)
        if hp:
            bar(pl, cx, feet + 14 * fs, hp[0], hp[1], s, "seaglass" if name.startswith("wren") else fill, guard=guard)
        x = cx - (len(chips) * 54 * s) / 2
        for kind, n in chips:
            x += chip(pl, x, feet + 38 * fs, kind, n, s) + 6 * s

    if act == 1:
        lampstone(pl, wx + 0.13 * W, feet - 2 * fs, 1.1 * fs)
        put("wren.idle", wx, 300, hp=(38, 50), chips=[("lit", 2)])
        put("stone.idle", 0.62 * W, 370, intent=("strike", 12), hp=(44, 44), chips=[("guard", 3)])
        put("stone.idle", 0.86 * W, 330, unlit=True, tint="#3A4684")  # an arrival, unread past the light (5.3)
    elif act == 2:
        # a salt wall built in front of Wren: a thing that stays in the fight (6.2)
        x, top = wx + 70 * fs, feet - 92 * fs  # a drystone wall of rough salt slabs, laid as one irregular mass
        outline = [(x, feet), (x - 4 * fs, top + 40 * fs), (x + 14 * fs, top + 8 * fs), (x + 60 * fs, top), (x + 96 * fs, top + 14 * fs),
                   (x + 118 * fs, top + 52 * fs), (x + 122 * fs, feet)]
        pl.poly(outline, "salt", width=2.6 * s, offset=(2, 1), jitter=1.5)
        for pts in ([(x + 4 * fs, top + 46 * fs), (x + 50 * fs, top + 40 * fs), (x + 70 * fs, top + 48 * fs), (x + 118 * fs, top + 56 * fs)],
                    [(x + 2 * fs, top + 72 * fs), (x + 44 * fs, top + 76 * fs), (x + 92 * fs, top + 70 * fs), (x + 120 * fs, top + 76 * fs)],
                    [(x + 50 * fs, top + 4 * fs), (x + 46 * fs, top + 40 * fs)], [(x + 86 * fs, top + 48 * fs), (x + 80 * fs, top + 72 * fs)],
                    [(x + 30 * fs, top + 76 * fs), (x + 26 * fs, feet)]):
            pl.line(pts, "key", 1.8 * s)
        pl.poly([(x + 70 * fs, top + 14 * fs), (x + 94 * fs, top + 20 * fs), (x + 104 * fs, top + 40 * fs), (x + 74 * fs, top + 36 * fs)], "seaglass", key=None, offset=(0, 0), jitter=1)
        put("wren.idle", wx, 300, hp=(31, 50), chips=[("guard", 9)], guard=9)
        put("eel.idle", 0.66 * W, 330, intent=("strike", "7×2"), hp=(36, 40), chips=[("rime", 2)])
    else:
        put("wren.idle", wx * 0.9, 300, hp=(42, 50), chips=[("lit", 1)])
        put("hungry.idle", 0.47 * W, 210, intent=("strike", 9), hp=(30, 30))
        put("stowe.idle", 0.72 * W, 345, unlit=True, hp=(120, 120), chips=[("rise", 2)], fill="violet")
    top_bar(pl, W, s, a["name"], {1: 4, 2: 8, 3: 11}[act])
    hand_row(pl, W, H, s)
    return pl, placed


# ---- the run: the cross-section ------------------------------------------------------------------------------------

LAYER = {  # Act 1's layer: 10 columns, 7 rows; T = Wren's tunnels, then what the light shows next to them
    "tunnel": [(0, 0), (1, 0), (2, 0), (2, 1), (3, 1), (3, 2), (3, 3), (4, 3)],
    "lit": {(0, 1): "plain", (1, 1): "vein", (4, 1): "fight", (2, 2): "person", (4, 2): "plain", (2, 3): "cave",
            (5, 3): "fight", (3, 4): "find", (4, 4): "vein", (4, 0): None, (3, 0): "plain"},
    "boss": (5, 6),
    "wren": (4, 3),
}


def cell_icon(pl, kind, cx, cy, s):
    if kind == "fight":
        stamp(pl, cx, cy - 22 * s, "strike", "", s * 0.8)
    elif kind == "vein":
        glyph(pl, "ore", cx - 20 * s, cy - 20 * s, 40 * s)
        for dx, dy in ((-24, -18), (20, 16)):
            star(pl, cx + dx * s, cy + dy * s, 6 * s, "quartz")
    elif kind == "cave":
        pl.d.pieslice([(cx - 28 * s) * SS, (cy - 22 * s) * SS, (cx + 28 * s) * SS, (cy + 34 * s) * SS], 180, 360, fill=rgb("deep"))
        pl.line([(cx - 28 * s, cy + 6 * s), (cx + 28 * s, cy + 6 * s)], "key", 2.2)
    elif kind == "find":  # a cairn
        for k, (dx, dy, r) in enumerate(((0, 14, 16), (0, -4, 12), (0, -18, 8))):
            pl.ellipse((cx + dx * s - r * s * 1.3, cy + dy * s - r * s * 0.7, cx + dx * s + r * s * 1.3, cy + dy * s + r * s * 0.7), "slate_lt", width=2)
    elif kind == "person":  # head and shoulders
        pl.ellipse((cx - 11 * s, cy - 26 * s, cx + 11 * s, cy - 4 * s), "flesh", width=2)
        pl.d.pieslice([(cx - 24 * s) * SS, (cy - 2 * s) * SS, (cx + 24 * s) * SS, (cy + 44 * s) * SS], 180, 360, fill=rgb("seaglass"), outline=rgb("key"), width=2 * SS)


def hanging_house(pl, cx, top, w, s, raised=("lantern",), interior=False):
    """The Hanging House: grey-blue planks (no raw wood), a slate roof, hung on Amos's chain."""
    h = w * 0.78
    x0, x1 = cx - w / 2, cx + w / 2
    pl.poly([(x0 - 0.08 * w, top + 0.3 * h), (cx, top), (x1 + 0.08 * w, top + 0.3 * h)], "slate_dk", width=2.6 * s)
    pl.poly([(x0, top + 0.3 * h), (x1, top + 0.3 * h), (x1, top + h), (x0, top + h)], "slate_lt" if not interior else "sky", width=2.6 * s)
    for k in range(1, 6):
        y = top + 0.3 * h + (0.7 * h) * k / 6
        pl.line([(x0 + 3, y), (x1 - 3, y)], "slate", 1.6 * s)
    pl.rrect((cx - 0.1 * w, top + 0.48 * h, cx + 0.1 * w, top + 0.68 * h), 3 * s, "lamp", width=2 * s)
    if "lantern" in raised:  # the lampstone lantern, hung under the floor
        pl.line([(cx, top + h), (cx, top + h + 0.25 * h)], "key", 2 * s)
        glyph(pl, "lit", cx - 0.1 * w, top + h + 0.22 * h, 0.2 * w)


def cross_section(W, H):
    s = min(W / 1440, H / 900)
    pl = Plate(W, H, ground="slate", seed=21)
    top_h = 50 * s
    sky_y1 = top_h + 0.11 * H
    strata(pl, 1, 0, W, sky_y1 + 18 * s, H, n=7)
    night_sky(pl, 0, W, top_h, sky_y1)
    turf(pl, 0, W, sky_y1)
    for k, x in enumerate((0.03, 0.24, 0.3)):
        cottage(pl, x * W, sky_y1 + 2, s)
    # the well: a straight burnt bore down the left, the house at its top on the chain
    wx0, wx1 = 0.08 * W, 0.15 * W
    pl.poly([(wx0, sky_y1 - 4), (wx1, sky_y1 - 4), (wx1, H + 4), (wx0, H + 4)], "deep", width=2.6, offset=(0, 0), jitter=1.5)
    pl.poly([(wx0 + 6, sky_y1), (wx0 + 14, sky_y1), (wx0 + 14, H), (wx0 + 6, H)], "#3A4684", key=None, offset=(0, 0), jitter=0)
    pl.line([((wx0 + wx1) / 2, sky_y1 - 30 * s), ((wx0 + wx1) / 2, sky_y1 + 46 * s)], "slate_lt", 3 * s)
    pl.poly([(wx0 - 20 * s, sky_y1 - 34 * s), (wx1 + 20 * s, sky_y1 - 34 * s), (wx1 + 14 * s, sky_y1 - 26 * s), (wx0 - 14 * s, sky_y1 - 26 * s)], "slate_dk", width=2)
    hanging_house(pl, (wx0 + wx1) / 2, sky_y1 + 44 * s, (wx1 - wx0) * 1.5, s)
    # the layer: a grid nobody sees; tunnels carved as rounded passages, lit cells as windows of paler ink
    gx0, gx1 = 0.19 * W, 0.97 * W
    gy0, gy1 = sky_y1 + 30 * s, H - 26 * s
    cols, rows = 10, 7
    cw, ch = (gx1 - gx0) / cols, (gy1 - gy0) / rows

    def centre(c, r):
        return gx0 + cw * (c + 0.5), gy0 + ch * (r + 0.5)

    for (c, r), kind in LAYER["lit"].items():  # what the light reaches: a pocket of paler ink, never a tile
        x, y = centre(c, r)
        pts = []
        for k in range(14):
            a = 2 * math.pi * k / 14
            rr = 1 + 0.12 * math.sin(3 * a + c + r) + pl.rng.uniform(-0.05, 0.05)
            pts.append((x + cw * 0.44 * rr * math.cos(a), y + ch * 0.4 * rr * math.sin(a)))
        pl.poly(pts, "#B9CBE3", key="slate_lt", width=1.6 * s, offset=(0, 0), jitter=0)
    # the tunnel: from the well's side, a carved passage through each dug cell
    pts = [(wx1, centre(0, 0)[1])] + [centre(c, r) for c, r in LAYER["tunnel"]]
    pl.line(pts, "key", 0.5 * ch + 6 * s)
    pl.line(pts, "#C8E3DA", 0.5 * ch)
    for c, r in LAYER["tunnel"]:
        x, y = centre(c, r)
        pl.ellipse((x - 0.3 * ch, y - 0.3 * ch, x + 0.3 * ch, y + 0.3 * ch), "#C8E3DA", key=None, offset=(0, 0))
    for (c, r), kind in LAYER["lit"].items():
        if kind:
            cell_icon(pl, kind, *centre(c, r), s)
    # the noise: what has been opened is heard below (a tell, never a number: story 6.1)
    bx, by = centre(4, 4)
    for r in (30, 46, 62):
        pl.d.arc([(bx - r * s * 1.6) * SS, (by + 30 * s - r * s * 0.5) * SS, (bx + r * s * 1.6) * SS, (by + 30 * s + r * s * 0.5) * SS], 20, 160, fill=rgb("lilac"), width=int(2.4 * s * SS))
    # the throat: where the Great Tor waits, known from the story, not shown
    tx, ty = centre(*LAYER["boss"])
    pl.poly([(tx - 90 * s, ty - 30 * s), (tx + 90 * s, ty - 30 * s), (tx + 26 * s, ty + 60 * s), (tx - 26 * s, ty + 60 * s)], "deep", width=3, offset=(0, 0), jitter=2)
    for k in range(4):  # the Great Tor's fingers over the throat's rim
        fx = tx - 54 * s + k * 30 * s
        pts = [(fx, ty - 30 * s), (fx + 6 * s, ty - 46 * s), (fx + 20 * s, ty - 48 * s), (fx + 26 * s, ty - 30 * s), (fx + 22 * s, ty - 4 * s), (fx + 6 * s, ty - 2 * s)]
        pl.poly(pts, "slate_dk", width=2.2, offset=(1, 0.6), jitter=0.8)
    # depth: the act's bands, marked on the well's side
    for frac, label in ((0.45, "midpoint"), (0.72, "late")):
        y = gy0 + (gy1 - gy0) * frac
        pl.line([(gx0 - 6 * s, y), (gx0 + 30 * s, y)], "quartz", 3 * s)
        pl.text((gx0 + 36 * s, y), label, 15 * s, "quartz", "gill-bold", "lm")
    # Wren, small, at the end of her tunnel
    wsp = sprite("wren.idle", ch * 0.86)
    x, y = centre(*LAYER["wren"])
    pl.paste(wsp, (x - wsp.width / 2, y + ch * 0.4 - wsp.height))
    top_bar(pl, W, s, "The Fell", 4)
    button(pl, W - 110 * s, H - 46 * s, "Go home", s)
    return pl, [{"who": "wren.idle", "cell": LAYER["wren"]}]


# ---- home: the Hanging House -----------------------------------------------------------------------------------------

def home(W, H):
    s = min(W / 1440, H / 900)
    fs = H / 900
    pl = Plate(W, H, ground="slate", seed=33)
    strata(pl, 1, 0, W, 50 * s, H, n=8)
    # the shaft: the well's straight bore, with the chain down its middle
    sx0, sx1 = 0.2 * W, 0.8 * W
    pl.poly([(sx0, 40 * s), (sx1, 40 * s), (sx1 + 8, H + 4), (sx0 - 8, H + 4)], "deep", width=3, offset=(0, 0), jitter=3)
    pl.poly([(sx0 + 30 * s, 40 * s), (sx0 + 60 * s, 40 * s), (sx0 + 52 * s, H), (sx0 + 26 * s, H)], "#3A4684", key=None, offset=(0, 0), jitter=0)
    cx = W / 2
    pl.line([(cx, 40 * s), (cx, 0.15 * H)], "slate_lt", 5 * s)
    for k in range(9):  # chain links
        y = 50 * s + k * 0.012 * H
        pl.ellipse((cx - 5 * s, y, cx + 5 * s, y + 0.012 * H), None, key="slate_lt", width=2.4 * s)
    # the house, cut away: two floors, the roof, the raised things and the empty mounts
    hx0, hx1 = 0.25 * W, 0.75 * W
    hy0, hy1 = 0.15 * H, 0.8 * H
    mid = hy0 + (hy1 - hy0) * 0.47
    pl.poly([(hx0 - 30 * s, hy0 + 70 * fs), (cx, hy0), (hx1 + 30 * s, hy0 + 70 * fs)], "slate_dk", width=3)
    for k in range(5):
        x = hx0 + (hx1 - hx0) * (k + 0.5) / 5
        pl.line([(x - 40 * s, hy0 + 56 * fs), (x + 40 * s, hy0 + 56 * fs)], "slate", 2)
    pl.poly([(hx0, hy0 + 70 * fs), (hx1, hy0 + 70 * fs), (hx1, hy1), (hx0, hy1)], "#DCE7F2", width=3, offset=(0, 0), jitter=1)
    for k in range(1, 10):  # the back wall's planks, grey-blue
        y = hy0 + 70 * fs + (hy1 - hy0 - 70 * fs) * k / 10
        pl.line([(hx0 + 4, y), (hx1 - 4, y)], "#C2D2E6", 2)
    pl.poly([(hx0, mid), (hx1, mid), (hx1, mid + 16 * fs), (hx0, mid + 16 * fs)], "slate", width=2.4, offset=(0, 0), jitter=0)
    pl.poly([(hx0 - 8, hy1), (hx1 + 8, hy1), (hx1 + 8, hy1 + 18 * fs), (hx0 - 8, hy1 + 18 * fs)], "slate", width=2.4, offset=(0, 0), jitter=0)
    # Amos's bell under the eave, its rope up the shaft: one bell up, three bells down
    bx, by = hx0 + 10 * s, hy0 + 80 * fs
    pl.line([(bx, 40 * s), (bx, by)], "slate_lt", 2 * s)
    pl.poly([(bx - 14 * s, by + 30 * s), (bx - 9 * s, by + 6 * s), (bx, by), (bx + 9 * s, by + 6 * s), (bx + 14 * s, by + 30 * s)], "sky", width=2.2 * s, jitter=0)
    pl.ellipse((bx - 4 * s, by + 28 * s, bx + 4 * s, by + 36 * s), "key", key=None, offset=(0, 0))
    # upper floor: the bunk (rest; the deck and the pack), Tansy's counter (trade)
    up_floor = mid
    bx0 = hx0 + 30 * s
    pl.rrect((bx0, up_floor - 70 * fs, bx0 + 190 * s, up_floor - 30 * fs), 8 * s, "sky", width=2.4 * s)
    pl.rrect((bx0 + 6 * s, up_floor - 88 * fs, bx0 + 60 * s, up_floor - 64 * fs), 8 * s, "paper", width=2 * s)
    for k in range(3):
        card_back(pl, bx0 + 110 * s + k * 4 * s, up_floor - 118 * fs - k * 3 * s, 34 * s, s * 0.6)
    glyph(pl, "bread", bx0 + 160 * s, up_floor - 104 * fs, 34 * s)
    button(pl, bx0 + 95 * s, up_floor - 150 * fs, "Rest", s * 0.85)
    tx1 = hx1 - 30 * s
    pl.poly([(tx1 - 210 * s, up_floor - 64 * fs), (tx1, up_floor - 64 * fs), (tx1, up_floor), (tx1 - 210 * s, up_floor)], "seaglass", width=2.4)
    for k, g in enumerate(("ore", "coin", "bread", "slate")):
        glyph(pl, g, tx1 - 200 * s + k * 50 * s, up_floor - 100 * fs, 36 * s)
    # Tansy's shelves, not raised yet: an outline where they would hang
    pl.rrect((tx1 - 210 * s, up_floor - 230 * fs, tx1, up_floor - 120 * fs), 4 * s, None, key="slate", width=2 * s)
    pl.text((tx1 - 105 * s, up_floor - 175 * fs), "+", 40 * s, "slate", "rock", "mm")
    button(pl, tx1 - 105 * s, up_floor - 260 * fs, "Trade", s * 0.85)
    # lower floor: Keld's forge on the splinter's heat (white, a touch of gold, no flame), the workbench mount
    lo_floor = hy1
    fx = hx0 + 0.15 * (hx1 - hx0)
    pl.rrect((fx - 70 * s, lo_floor - 110 * fs, fx + 70 * s, lo_floor), 10 * s, "slate_dk", width=2.6 * s)
    pl.rrect((fx - 44 * s, lo_floor - 92 * fs, fx + 44 * s, lo_floor - 48 * fs), 6 * s, "noon", width=2.2 * s)
    glyph(pl, "splinter", fx - 14 * s, lo_floor - 92 * fs, 42 * s)
    pl.poly([(fx + 64 * s, lo_floor - 36 * fs), (fx + 120 * s, lo_floor - 36 * fs), (fx + 110 * s, lo_floor - 20 * fs), (fx + 74 * s, lo_floor - 20 * fs)], "slate", width=2)
    pl.rrect((fx + 88 * s, lo_floor - 20 * fs, fx + 98 * s, lo_floor), 2 * s, "slate", width=2)
    pl.figmask = Image.new("L", (W, H), 0)
    keld = sprite("keld.idle", 270 * fs)
    kx = hx0 + 0.37 * (hx1 - hx0)
    stand(pl, keld, kx, lo_floor, True)
    pl.figmask.paste(keld.getchannel("A"), (round(kx - keld.width / 2), round(lo_floor - keld.height + 4)), keld.getchannel("A"))
    button(pl, fx, lo_floor - 140 * fs, "Forge", s * 0.85)
    wren = sprite("wren.idle", 270 * fs)
    wx = hx0 + 0.6 * (hx1 - hx0)
    stand(pl, wren, wx, lo_floor, True)
    pl.figmask.paste(wren.getchannel("A"), (round(wx - wren.width / 2), round(lo_floor - wren.height + 4)), wren.getchannel("A"))
    # the larder's mount, not raised yet
    pl.rrect((cx - 70 * s, up_floor - 64 * fs, cx + 70 * s, up_floor - 4 * fs), 4 * s, None, key="slate", width=2 * s)
    pl.text((cx, up_floor - 34 * fs), "+", 34 * s, "slate", "rock", "mm")
    pl.rrect((hx1 - 230 * s, lo_floor - 70 * fs, hx1 - 30 * s, lo_floor - 30 * fs), 4 * s, None, key="slate", width=2 * s)
    pl.text((hx1 - 130 * s, lo_floor - 50 * fs), "+", 34 * s, "slate", "rock", "mm")
    button(pl, hx1 - 130 * s, lo_floor - 100 * fs, "Raise", s * 0.85)
    # under the floor: the lampstone lantern, raised in Act 1, lighting the shaft below
    pl.line([(cx, hy1 + 18 * fs), (cx, hy1 + 50 * fs)], "key", 3 * s)
    pl.ellipse((cx - 90 * s, hy1 + 70 * fs, cx + 90 * s, hy1 + 170 * fs), "#3E5A8F", key=None, offset=(0, 0))
    glyph(pl, "lit", cx - 30 * s, hy1 + 46 * fs, 60 * s)
    top_bar(pl, W, s, "The Hanging House", 0)
    button(pl, W - 100 * s, H - 46 * s, "Dig", s)
    return pl, []


def main():
    OUT.mkdir(exist_ok=True)
    report = {}
    for W, H in SIZES:
        for name, make in (("fight_fell", lambda: fight(1, W, H)), ("fight_salt", lambda: fight(2, W, H)),
                           ("fight_noon", lambda: fight(3, W, H)), ("cross_section", lambda: cross_section(W, H)),
                           ("home", lambda: home(W, H))):
            pl, placed = make()
            path = OUT / f"{name}.{W}x{H}.png"
            pl.done().save(path)
            if getattr(pl, "figmask", None) is not None:
                (OUT / "masks").mkdir(exist_ok=True)
                pl.figmask.save(OUT / "masks" / path.name)
            words = [w for t in pl.texts for w in str(t).replace("·", " ").split() if any(ch.isalpha() for ch in w)]
            report[path.name] = {"words_at_rest": len(words), "words": words, "placed": placed}
            print(f"{path.name}: {len(words)} words at rest")
    for act, key in ((1, "fell"), (2, "salt"), (3, "noon")):  # each place's ground alone, measured as a plate
        pl, _ = fight(act, 1440, 900, bare=True)
        pl.done().save(OUT / f"ground_{key}.1440x900.png")
    (OUT / "screens.json").write_text(json.dumps(report, indent=1) + "\n")
    if missing:
        print("missing (stand-ins drawn):", ", ".join(sorted(missing)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
