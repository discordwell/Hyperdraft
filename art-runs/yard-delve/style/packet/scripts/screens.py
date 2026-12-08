#!/usr/bin/env python3
"""The packet's composed screens (T6, The Buried Sun), built from the kept pictures and the drawn parts. Round 2 drew
them; round 3 amended them on its referee's F2 to F5 (each change says so where it is made).

  python3 screens.py      writes ../screens/<strength>/<screen>.<W>x<H>.png, the figure masks beside them, each
                          place's bare ground as a plate, and ../screens/screens.json (captions, words, placements)

Two strengths (LN16 (5)): `picked`, the packet's inks; `further`, one step further in colour (kit.STRENGTHS). Five
screens each, at 1440x900 and 1024x768: a fight in each act's place, the run's cross-section, and the home. As picked,
the pictures are the kept style's, final/print. One step further, the figures are round 3's full-strength pulls
(../pulls/sprites/*.idle.full.png, pull.py). No pixel of a generated picture is touched at either strength.

The fight screens' furniture is a placeholder (LN16 (4)): the turn is T3's. The cards along the bottom show their frames
and rarity only. No energy, no cost seal, no draw or discard pile and no End turn is drawn.
"""
import json
import math
import random
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import kit  # noqa: E402
from kit import K, SS, Field, Plate, block, card, glyph, ring_masks, rgb, stamp, star  # noqa: E402
import places  # noqa: E402  draft-1's places (night sky, turf, crystals, cottages), unchanged

RUN = HERE.parents[2]  # art-runs/yard-delve
FINAL = RUN / "final" / "print"
OUT = HERE.parent / "screens"
SIZES = [(1440, 900), (1024, 768)]
TINT = "#3A4684"  # draft-1's ink for the dark; round 2 prints an arrival in the unread dark ground ink (g_fell_dark_b)
MOON = (0xB9, 0xD8, 0xEE)  # and its moonlight rim (the synthesis's graft, style/synthesis/scripts/rim.py)

CAPTION_TURN = ("Placeholder furniture: the turn is not designed yet (T3 decides it). The cards along the bottom show "
                "their frames and rarity only; no energy, cost, piles or End turn is drawn, and the row is T3's.")

HAND = [  # (picture, name, rarity, (glyph, number)); Slate Prop has no picture: its glyph on a slate window
    ("card.lampstone", "Lampstone", "common", ("lit", 2)),
    ("card.bluesilver_pick", "Bluesilver Pick", "uncommon", ("strike", 6)),
    (None, "Slate Prop", "common", ("guard", 5)),
    ("card.salt_wall", "Salt Wall", "uncommon", ("guard", 9)),
    ("card.roots_edge", "Roots Edge", "rare", ("strike", 14)),
]


WREN_HP = (38, 50)  # one number, on the top bar and under her on every screen (round 2's referee, F5)

# The figures a screen stands. As picked they are the kept style's (final/print). One step further they are round 3's
# full-strength pulls (pull.py, variant "full"), one a figure; a figure with no such pull stands as picked.
PULLS = HERE.parent / "pulls" / "sprites"
FULL = {"char.player.idle": "wren", "char.villain.idle": "stowe", "char.risen_stone.idle": "stone",
        "char.salt_eel.idle": "eel", "char.heat_hungry.idle": "hungry"}
CAST = {"strength": "picked"}


def figure_path(name):
    full = PULLS / f"{FULL.get(name, '-')}.idle.full.png"
    return full if CAST["strength"] == "further" and full.exists() else FINAL / f"{name}.png"


def sprite(name, height):
    im = Image.open(figure_path(name)).convert("RGBA")
    im = im.crop(im.getchannel("A").getbbox())
    s = height / im.height
    return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)


def art(name):
    return Image.open(FINAL / f"{name}.png").convert("RGB")


def rimmed(sp, H):
    """An arrival past the light: printed in the dark's ink, its outer 3 px (at 900 tall) in moonlight."""
    a = np.asarray(sp).copy()
    solid = a[..., 3] > 127
    a[..., :3] = rgb("g_fell_dark_b")[:3]
    a[..., 3] = np.where(solid, 225, 0)
    ring = solid & ~ndimage.binary_erosion(solid, iterations=max(2, round(3 * H / 900)))
    a[ring, :3] = MOON
    a[ring, 3] = 255
    return Image.fromarray(a, "RGBA")


# ---- the bars every screen shares ------------------------------------------------------------------------------------

def top_bar(pl, W, s, place, depth):
    h = 50 * s
    pl.poly([(-4, -4), (W + 4, -4), (W + 4, h), (-4, h)], "paper", width=2.4, offset=(0, 0), jitter=0)
    x = 18 * s
    for g, label in (("health", f"{WREN_HP[0]}/{WREN_HP[1]}"), ("bread", "3"), ("ore", "5"), ("coin", "42")):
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


def card_row(pl, W, H, s):
    """The placeholder row: five card faces laid flat, as specimens of the frame (LN16 (4))."""
    w = 132 * s
    gap = 18 * s
    x0 = (W - (5 * w + 4 * gap)) / 2
    y = H - 1.4 * w - 8 * s  # the row's top sits under the band the figures stand in (rows 430 to 880 of 1080)
    for k, (a, name, rarity, line) in enumerate(HAND):
        card(pl, x0 + k * (w + gap), y, w, art(a) if a else None, name, rarity, line, s)
    return y


def button(pl, cx, cy, label, s=1.0):
    K.button(pl, cx, cy, label, s)


# ---- a fight ---------------------------------------------------------------------------------------------------------

def lights(size, y0, floor_y, B, W, dark=None, ring=None, dark_light="dark"):
    """The prints of a fight's ground, in order: the place's own light everywhere, its dark at the room's sides, and a
    light set down as two rings, the outer `lit` and the inner `glow`. Light reaches the back wall and the floor's
    course, never the ground under it."""
    room_bottom = floor_y + B
    prints = [("moon", None)]
    if dark:
        m = Image.new("L", size, 0)
        dd = ImageDraw.Draw(m)
        for side, reach in enumerate(dark):
            if reach <= 0:
                continue
            xs, d = (0, 1) if side == 0 else (W, -1)
            n = 40
            edge = [(xs + d * W * reach * (0.86 + 0.14 * math.sin(t / n * 5.0 + side * 1.7)), y0 + (room_bottom - y0) * t / n) for t in range(n + 1)]
            dd.polygon([((xs - d * 20) * SS, (y0 - 4) * SS)] + [(x * SS, y * SS) for x, y in edge] + [((xs - d * 20) * SS, room_bottom * SS)], fill=255)
        prints.append((dark_light, m))
    if ring:
        cx, rx, ry = ring
        for light, k in (("lit", 1.0), ("glow", 0.55)):
            m = ring_masks(size, [(cx, floor_y, rx * k, ry * k)])
            ImageDraw.Draw(m).rectangle([0, int(room_bottom * SS), size[0], size[1]], fill=0)
            prints.append((light, m))
    return prints


def floor_rings(pl, cx, floor_y, rxs, fs, ink):
    """A light's rings printed flat on the floor: the near half of each ellipse."""
    for k, rx in enumerate(rxs):
        pl.d.arc([(cx - rx) * SS, (floor_y - 10 * fs) * SS, (cx + rx) * SS, (floor_y + (34 - 8 * k) * fs) * SS], 0, 180, fill=rgb(ink), width=int(5 * fs * SS))


def heather(pl, x0, x1, y, fs, rng):
    """Heather under the frost on the Fell's turf: low round clumps in the rose, each with a few carved sprigs."""
    x = x0 + rng.uniform(0, 60) * fs
    while x < x1:
        w = rng.uniform(34, 64) * fs
        h = rng.uniform(13, 19) * fs
        n = 12
        top = [(x + w * k / n, y - h * math.sin(math.pi * k / n) ** 0.7 - (2.5 * fs if k % 2 else 0)) for k in range(n + 1)]
        pl.poly([(x, y + 4 * fs)] + top + [(x + w, y + 4 * fs)], "rose", width=1.6, offset=(0.8, 0.5), jitter=0)
        for k in (0.3, 0.55, 0.78):
            pl.line([(x + w * k, y + 2 * fs), (x + w * k + 2 * fs, y - h * 0.55)], "rose_lt", 1.6 * fs)
        x += w + rng.uniform(26, 90) * fs


def fight(act, W, H, strength, bare=False, row=True):
    s = min(W / 1440, H / 900)
    # The stage (blocks, figures, lights) scales with the screen as the furniture does, so a 4:3 screen shows the same
    # fight with more ground above and below it. Round 2 scaled the stage by the height alone: at 1024x768 the same
    # figures stood in a narrower room, and three of them crowded the Noon Hall.
    fs = s
    B = 64 * fs
    size = (W * SS, H * SS)
    top_h = 50 * s
    rng = random.Random(act * 101)
    pl = Plate(W, H, ground={1: "night", 2: "g_salt_moon_a", 3: "g_noon_moon_a"}[act], seed=act * 7)
    sky_y1 = 0.155 * H if act == 1 else top_h
    y0 = sky_y1 + 14 * fs if act == 1 else top_h - 0.3 * B
    cols = math.ceil(W / B) + 2
    rows = math.ceil((H - y0) / B) + 1
    f = Field(-0.4 * B, y0, B, cols, rows, seed=act * 13, edge="cut", bond=(act == 3))
    rf = round((0.665 * H - y0) / B)  # the floor's course
    floor_y = y0 + rf * B
    top_room = 2 if act != 3 else 1
    for r in range(rows):
        for c in range(cols):
            if top_room <= r < rf:
                f.state[r][c] = "room"
            if r == top_room and (c < 3 or c > cols - 5) and act != 3:  # a stepped roof: dug block by block
                f.state[r][c] = "solid"
            if r == top_room + 1 and (c < 1 or c > cols - 3) and act != 3:
                f.state[r][c] = "solid"
            if act == 3 and top_room <= r < rf and c in (0, cols - 2, cols - 1):
                f.state[r][c] = "solid"
    for r in range(rows):  # each place's materials
        for c in range(cols):
            if act == 1:
                f.mat[r][c] = "bluesilver" if (r, c) in ((0, 7), (1, 15), (rf + 1, 4), (rf + 1, 13), (rf + 2, 9)) else "slate"
                if (r, c) == (1, 5):
                    f.mat[r][c] = "lampstone"  # a vein of lampstone in the roof, lit green on its own
            elif act == 2:
                f.mat[r][c] = "crust" if r in (0, rf + 2) or (r == 1 and c % 4 == 1) else "crust_floor" if r == rf else "salt"
                if (r, c) in ((1, 6), (0, 12), (1, cols - 4), (0, 3), (1, 14), (0, 18), (1, 10), (rf + 1, 8), (rf + 1, 2), (rf + 2, 17), (rf + 1, 20)):
                    f.mat[r][c] = "salt_iron"
            else:
                # gem-rock only at the hall's corners, its shadows: four blocks of the top course at each side, and two
                # courses under the floor at each side. Round 2 ran it down both side walls through the band the
                # figures stand in and on to the screen's foot: violet led the place by more than half with the row
                # of cards left out, and the walls' edges stood beside the figures.
                side = min(c, cols - 3 - c) if c < cols - 2 else 0  # blocks in from the nearer side wall
                corner = (r == 0 and side < 4) or (rf < r <= rf + 2 and side < 2)
                f.mat[r][c] = "gem" if corner else "noon"
                if (r, c) in ((0, 1), (rf + 1, 0), (0, cols - 4)):
                    f.mat[r][c] = "roots_metal"
    wx = 0.2 * W
    if act == 1:
        lx = 0.33 * W
        prints = lights(size, y0, floor_y, B, W, dark=(0.05, 0.2), ring=(lx, 0.2 * W, 324 * fs), dark_light="night")
    elif act == 2:
        lx = 0.43 * W
        prints = lights(size, y0, floor_y, B, W, dark=(0.065, 0.065), ring=(lx, 0.27 * W, 360 * fs))  # the lilac dark: a third ink, and narrow, so the brine's cyan leads
    else:
        lx = 0.3 * W
        prints = lights(size, y0, floor_y, B, W, ring=(lx, 0.14 * W, 252 * fs))
    pl.im.alpha_composite(f.print_lit(W, H, prints, room=kit.ROOM[act]))
    # The floor line the figures stand on: a carved cut in the floor's own ink, 7 L* under its face (kit.FLOOR_CUT).
    # Round 2 ruled it in the keyline across the whole screen, the longest edge in the band the figures stand in.
    pl.line([(0, floor_y), (W, floor_y)], kit.ink({1: "fell", 2: "salt", 3: "noon"}[act], "moon", "floor"), 3.0 * fs)
    if act == 1:  # a quartz seam through the roof's courses; the sky over the Fell; the turf laid over the top course
        kit.seam(pl, [(0, y0 + 0.9 * B), (0.18 * W, y0 + 0.62 * B), (0.4 * W, y0 + 1.1 * B), (0.62 * W, y0 + 0.7 * B), (0.85 * W, y0 + 1.25 * B), (W, y0 + 0.95 * B)], 6 * fs)
        places.night_sky(pl, 0, W, top_h, sky_y1)
        places.turf(pl, 0, W, sky_y1)
        heather(pl, 10 * fs, W, sky_y1 + 6 * fs, fs, rng)
    if act == 2:  # the old sea, kept in the salt: a shell carved in the roof
        sx, sy = f.xy(9, 1)
        pts = [(sx + B / 2 + 2.2 * t * fs * math.cos(t), sy + B / 2 + 2.2 * t * fs * math.sin(t) * 0.85) for t in [k * 0.25 for k in range(44)]]
        pl.line(pts, "gem", 3.5 * fs)
    pl.figmask = Image.new("L", (W, H), 0)
    pl.arrival = Image.new("L", (W, H), 0)
    placed = []
    feet = floor_y + 6 * fs
    if act == 1:  # lampstone set down: a block of it on the floor, its rings printed round it
        floor_rings(pl, lx, floor_y, (0.19 * W, 0.12 * W), fs, "lit_ring")
        block(pl, lx - 0.42 * B, floor_y - 0.84 * B, 0.84 * B, "lampstone", "glow", rng=rng)
    elif act == 2:  # the brine pool in the floor, the Salt's own light, and its rings
        floor_rings(pl, lx, floor_y, (0.2 * W,), fs, "brine_ring")
        pl.ellipse((lx - 0.09 * W, floor_y + 6 * fs, lx + 0.09 * W, floor_y + 34 * fs), "cyan", width=2.4, offset=(0, 0))
        pl.ellipse((lx - 0.065 * W, floor_y + 11 * fs, lx + 0.065 * W, floor_y + 28 * fs), "brine", key=None, offset=(0, 0))
    else:  # the caged sun behind Stowe; lampstone set down by Wren, its rings green
        cage(pl, 0.6 * W, top_h + 0.06 * H, 0.38 * H, 0.15 * W, fs)
        for cx, n in ((0.06 * W, 2), (0.93 * W, 2)):  # the sizes are still drawn from rng, so the rest of the screen stays as it was
            for k in range(n):
                rng.uniform(22, 36)  # round 2 stood two crystals at each foot of the wall, in the band the figures stand in
        floor_rings(pl, lx, floor_y, (0.13 * W, 0.08 * W), fs, "lit_ring")
        block(pl, lx - 0.38 * B, floor_y - 0.76 * B, 0.76 * B, "lampstone", "glow", rng=rng)
    if bare:
        return pl, placed

    def put(name, cx, height, intent=None, unlit=False, hp=None, chips=(), fill="rose", guard=0, arrival=False, shadow=True):
        sp = sprite(name, height * fs)
        if arrival:
            sp = rimmed(sp, H)
        if shadow:
            w = sp.width * 0.42
            pl.ellipse((cx - w, feet - 9 * fs, cx + w, feet + 9 * fs), fill=rgb("deep", 70), key=None)
        pl.paste(sp, (cx - sp.width / 2, feet - sp.height + 4))
        target = pl.arrival if arrival else pl.figmask
        target.paste(sp.getchannel("A"), (round(cx - sp.width / 2), round(feet - sp.height + 4)), sp.getchannel("A"))
        placed.append({"who": name, "cx": round(cx), "feet": round(feet), "h": sp.height, "w": sp.width, "arrival": arrival})
        top = feet - sp.height
        if intent or unlit:
            stamp(pl, cx, top - 54 * s, *(intent or ("hidden", "")), s=s, unlit=unlit, fill="paper" if strength == "picked" else "rose_lt")
        if hp:
            K.bar(pl, cx, feet + 14 * fs, hp[0], hp[1], s, "seaglass" if name == "char.player.idle" else fill, guard=guard)
        x = cx - (len(chips) * 54 * s) / 2
        for kind, n in chips:
            x += K.chip(pl, x, feet + 38 * fs, kind, n, s) + 6 * s

    if act == 1:
        put("char.player.idle", wx, 300, hp=WREN_HP, chips=[("lit", 2)])
        put("char.risen_stone.idle", 0.6 * W, 350, intent=("strike", 12), hp=(44, 44), chips=[("guard", 3)])
        put("char.risen_stone.idle", 0.87 * W, 320, unlit=True, arrival=True, shadow=False)
    elif act == 2:
        wall_x = wx + 64 * fs  # a drystone wall: salt blocks stacked without mortar, built in the fight (story 6.2)
        b = 0.62 * B
        for r, (n, off) in enumerate(((2, 0.0), (2, 0.5), (1, 0.5))):
            for k in range(n):
                block(pl, wall_x + (k + off) * b, floor_y - (r + 1) * b, b, ("crust", "salt", "salt_iron", "salt", "crust")[r * 2 + k], "glow", course=r + k, rng=rng, width=2.2)
        put("char.player.idle", wx, 300, hp=WREN_HP, chips=[("guard", 9)], guard=9)
        put("char.salt_eel.idle", 0.68 * W, 330, intent=("strike", "7×2"), hp=(36, 40), chips=[("rime", 2)])
    else:  # nothing casts a shadow in the glare; in lampstone's green, Wren does
        put("char.player.idle", 0.17 * W, 280, hp=WREN_HP, chips=[("lit", 1)])
        put("char.heat_hungry.idle", 0.47 * W, 180, intent=("strike", 9), hp=(30, 30), shadow=False)
        put("char.villain.idle", 0.74 * W, 310, unlit=True, hp=(120, 120), chips=[("rise", 2)], fill="gem", shadow=False)
    top_bar(pl, W, s, {1: "The Fell", 2: "The Salt", 3: "The Noon Hall"}[act], {1: 4, 2: 8, 3: 11}[act])
    if row:  # row=False: the place alone, measured without the placeholder row (round 2's referee, F4)
        card_row(pl, W, H, s)
    return pl, placed


def cage(pl, cx, top, bottom, w, fs):
    """The caged sun, hung high at the back of the hall on two chains: a round cage of ripened metal (the hall's violet),
    white inside, gold at its heart and in a ring round it. It sits above the figures, out of the band they stand in."""
    for x in (cx - w * 0.3, cx + w * 0.3):
        pl.line([(x, top - 0.06 * fs * 900), (x, top + 10 * fs)], "gem_dk", 3 * fs)
    r = min(w / 2, (bottom - top) / 2)
    my = (top + bottom) / 2
    pl.ellipse((cx - r, my - r, cx + r, my + r), "noon", key="gem_dk", width=6 * fs, offset=(0, 0))
    pl.ellipse((cx - 0.62 * r, my - 0.62 * r, cx + 0.62 * r, my + 0.62 * r), "sun_ring", key=None, offset=(0, 0))
    pl.ellipse((cx - 0.4 * r, my - 0.4 * r, cx + 0.4 * r, my + 0.4 * r), "noon", key=None, offset=(0, 0))
    pl.ellipse((cx - 0.18 * r, my - 0.18 * r, cx + 0.18 * r, my + 0.18 * r), "gold", key=None, offset=(0, 0))
    for k in (-2, -1, 0, 1, 2):  # the bars: meridians of the round cage
        ex = r * math.sin(k * math.pi / 6)
        pl.d.arc([(cx - abs(ex)) * SS, (my - r) * SS, (cx + abs(ex)) * SS, (my + r) * SS], 90 if k < 0 else -90, 270 if k < 0 else 90, fill=rgb("gem_dk"), width=int(4 * fs * SS)) if k else pl.line([(cx, my - r), (cx, my + r)], "gem_dk", 4 * fs)
    pl.line([(cx - r, my), (cx + r, my)], "gem_dk", 4 * fs)


# ---- the run: the cross-section, a dig grid of blocks -----------------------------------------------------------------

TUNNEL = [(0, 0), (1, 0), (2, 0), (2, 1), (3, 1), (4, 1), (4, 2), (4, 3), (5, 3), (6, 3)]
CONTENT = {(1, 1): "vein", (3, 0): "fight", (5, 1): "fight", (3, 2): "person", (5, 2): "lampstone", (3, 3): "cave",
           (7, 3): "fight", (5, 4): "cairn", (6, 4): "vein", (7, 2): "vein", (2, 2): "vein"}


def cross_section(W, H, strength):
    s = min(W / 1440, H / 900)
    fs = H / 900
    size = (W * SS, H * SS)
    pl = Plate(W, H, ground="g_deep", seed=21)
    top_h = 50 * s
    sky_y1 = top_h + 0.06 * H
    B = 80 * fs
    gx0 = 0.185 * W
    gy0 = sky_y1 + 14 * fs
    cols = math.ceil((W - gx0) / B) + 1
    rows = math.ceil((H - gy0) / B)
    f = Field(gx0, gy0, B, cols, rows, seed=5)
    for c, r in TUNNEL:
        f.state[r][c] = "hole"
    for (c, r), kind in CONTENT.items():
        f.mat[r][c] = {"vein": "bluesilver", "lampstone": "lampstone"}.get(kind, "slate")
        if kind == "cave":
            f.state[r][c] = "hole"
    for c, r in ((9, 1), (10, 5), (12, 2), (2, 5), (8, 6), (11, 0)):  # ore the light has not reached: there, unread
        if r < rows and c < cols:
            f.mat[r][c] = "bluesilver"
    tc = 9  # the throat at the bottom: blocks taken out in a funnel, where the Great Tor waits
    for c, r in ((tc - 1, rows - 2), (tc, rows - 2), (tc + 1, rows - 2), (tc, rows - 1), (tc - 1, rows - 1), (tc + 1, rows - 1)):
        if 0 <= r < rows and c < cols:
            f.state[r][c] = "hole"
    # the light: what her lampstone shows round the tunnel, in the slate's own colours; the rest is unread
    seen = Image.new("L", size, 0)
    d = ImageDraw.Draw(seen)
    for c, r in TUNNEL:
        x, y = f.xy(c, r)
        rr = 1.3 * B
        d.ellipse([(x + B / 2 - rr) * SS, (y + B / 2 - rr) * SS, (x + B / 2 + rr) * SS, (y + B / 2 + rr) * SS], fill=255)
    wxy = f.xy(6, 3)
    near = ring_masks(size, [(wxy[0] + B / 2, wxy[1] + B / 2, 2.2 * B, 1.8 * B)])
    glow = ring_masks(size, [(wxy[0] + B / 2, wxy[1] + B / 2, 1.1 * B, 0.9 * B)])
    tx_, ty_ = f.xy(tc, rows - 2)
    deep = ring_masks(size, [(tx_ + B / 2, ty_ + B, 3.6 * B, 2.2 * B)])  # the hill's root, round the throat: the night's own ink
    pl.im.alpha_composite(f.print_lit(W, H, [("dark", None), ("night", deep), ("moon", seen), ("lit", near), ("glow", glow)]))
    places.night_sky(pl, 0, W, top_h, sky_y1)
    places.turf(pl, 0, W, sky_y1)
    heather(pl, 0.2 * W, W, sky_y1 + 6 * fs, fs, random.Random(4))
    for x in (0.03, 0.24, 0.3):
        places.cottage(pl, x * W, sky_y1 + 2, s)
    # the well: a straight burnt bore down the left; the house on its chain near the top
    wx0, wx1 = 0.075 * W, 0.155 * W
    pl.poly([(wx0, sky_y1 - 4), (wx1, sky_y1 - 4), (wx1, H + 4), (wx0, H + 4)], "g_deep", width=2.6, offset=(0, 0), jitter=1.5)
    hcx = (wx0 + wx1) / 2
    pl.line([(hcx, sky_y1 - 30 * s), (hcx, sky_y1 + 30 * s)], "slate_lt", 3 * s)
    pl.poly([(wx0 - 22 * s, sky_y1 - 34 * s), (wx1 + 22 * s, sky_y1 - 34 * s), (wx1 + 16 * s, sky_y1 - 26 * s), (wx0 - 16 * s, sky_y1 - 26 * s)], "slate_dk", width=2)
    house_small(pl, hcx, sky_y1 + 30 * s, wx1 - wx0 + 8 * s, s, fs, random.Random(3))
    for (c, r), kind in CONTENT.items():  # what the light shows, on the blocks it reaches
        x, y = f.xy(c, r)
        cx, cy = x + B / 2, y + B / 2
        if kind == "fight":  # on the map a fight is a stamp in the madder rose
            stamp(pl, cx, cy - 22 * s, "strike", "", s * 0.8, fill="rose_lt")
        elif kind == "person":
            pl.ellipse((cx - 23 * s, cy - 23 * s, cx + 23 * s, cy + 23 * s), "paper", width=2 * s, offset=(0, 0))
            pl.ellipse((cx - 8 * s, cy - 16 * s, cx + 8 * s, cy), "flesh", width=1.8)
            pl.d.pieslice([(cx - 17 * s) * SS, (cy + 1 * s) * SS, (cx + 17 * s) * SS, (cy + 34 * s) * SS], 180, 360, fill=rgb("seaglass"), outline=rgb("key"), width=2 * SS)
        elif kind == "cairn":
            for dy, rr in ((14, 16), (-2, 12), (-15, 8)):
                pl.ellipse((cx - rr * s * 1.3, cy + dy * s - rr * s * 0.7, cx + rr * s * 1.3, cy + dy * s + rr * s * 0.7), "slate_lt", width=2)
        elif kind == "cave":
            pl.d.pieslice([(cx - 26 * s) * SS, (cy - 10 * s) * SS, (cx + 26 * s) * SS, (cy + 38 * s) * SS], 180, 360, fill=rgb("night"))
    bx, by = f.xy(6, 4)  # the noise: what has been opened is heard below, in the rose of what comes (a tell, never a number: story 6.1)
    for rr in (30, 46, 62):
        pl.d.arc([(bx + B / 2 - rr * s * 1.6) * SS, (by + B * 0.3 - rr * s * 0.5) * SS, (bx + B / 2 + rr * s * 1.6) * SS, (by + B * 0.3 + rr * s * 0.5) * SS], 20, 160, fill=rgb("rose"), width=int(4.5 * s * SS))
    tx, ty = f.xy(tc, rows - 2)  # the Great Tor's fingers over the throat's rim
    for k in range(4):
        fx = tx - 0.55 * B + k * 0.62 * B
        pts = [(fx, ty + 6 * s), (fx + 6 * s, ty - 16 * s), (fx + 22 * s, ty - 18 * s), (fx + 28 * s, ty + 6 * s), (fx + 24 * s, ty + 30 * s), (fx + 6 * s, ty + 32 * s)]
        pl.poly(pts, "slate_dk", width=2.2, offset=(1, 0.6), jitter=0.8)
    for frac, label in ((0.45, "midpoint"), (0.72, "late")):  # depth, marked on the grid's edge
        y = gy0 + (H - gy0) * frac
        pl.line([(gx0 - 6 * s, y), (gx0 + 30 * s, y)], "quartz", 3 * s)
        pl.text((gx0 + 36 * s, y), label, 15 * s, "quartz", "gill-bold", "lm")
    wsp = sprite("char.player.idle", B * 0.9)
    x, y = wxy
    pl.paste(wsp, (x + B / 2 - wsp.width / 2, y + B - 4 * fs - wsp.height))
    pl.figmask = Image.new("L", (W, H), 0)
    pl.figmask.paste(wsp.getchannel("A"), (round(x + B / 2 - wsp.width / 2), round(y + B - 4 * fs - wsp.height)), wsp.getchannel("A"))
    top_bar(pl, W, s, "The Fell", 4)
    button(pl, W - 110 * s, H - 46 * s, "Go home", s)
    return pl, [{"who": "char.player.idle", "cell": [6, 3]}]


def house_small(pl, cx, top, w, s, fs, rng):
    """The Hanging House as the run shows it: two courses of slate blocks, a lampstone window, a slate roof, and the
    lampstone lantern hung under its floor (Act 1's raised thing)."""
    b = w / 3
    for r in range(2):
        for k in range(3):
            block(pl, cx - w / 2 + k * b, top + b * 0.7 + r * b, b, "lampstone" if (r, k) == (0, 1) else "slate", "moon", course=r + k, rng=rng, width=1.4)
    pl.poly([(cx - w / 2 - 6 * s, top + b * 0.72), (cx, top - b * 0.1), (cx + w / 2 + 6 * s, top + b * 0.72)], "slate_dk", width=2 * s)
    pl.line([(cx, top + b * 2.7), (cx, top + b * 3.1)], "key", 2 * s)
    block(pl, cx - b * 0.4, top + b * 3.1, b * 0.8, "lampstone", "glow", rng=rng, width=1.4)


# ---- home: the Hanging House, raised in blocks ------------------------------------------------------------------------

def home(W, H, strength):
    s = min(W / 1440, H / 900)
    fs = H / 900
    size = (W * SS, H * SS)
    pl = Plate(W, H, ground="g_deep", seed=33)
    rng = random.Random(33)
    B = 72 * fs
    top_h = 50 * s
    cx = W / 2
    # the well's walls in section: slate courses either side of the shaft; the house's lantern lights them from below
    f = Field(-0.3 * B, top_h - 0.2 * B, B, math.ceil(W / B) + 2, math.ceil(H / B) + 1, seed=8, edge="cut")
    for r in range(f.rows):
        for c in range(f.cols):
            x, _ = f.xy(c, r)
            f.state[r][c] = "solid" if (x + B < 0.21 * W or x > 0.79 * W) else "open"
            f.mat[r][c] = "bluesilver" if (r * 7 + c * 3) % 13 == 0 else "slate"
    lit = ring_masks(size, [(cx, 1.02 * H, 0.46 * W, 0.34 * H)])
    glow = ring_masks(size, [(cx, 1.02 * H, 0.3 * W, 0.2 * H)])
    pl.im.alpha_composite(f.print_lit(W, H, [("dark", None), ("lit", lit), ("glow", glow)]))
    pl.line([(cx, top_h), (cx, 0.12 * H)], "slate_lt", 5 * s)
    for k in range(6):
        y = top_h + 6 * s + k * 0.012 * H
        pl.ellipse((cx - 5 * s, y, cx + 5 * s, y + 0.012 * H), None, key="slate_lt", width=2.4 * s)
    # the house, cut away: walls a block thick, two floors of slate slabs, a slate roof
    b = 0.5 * B
    hx0 = 0.26 * W
    n = int((0.74 * W - hx0) / b)
    hx1 = hx0 + n * b
    hy0, hy1 = 0.2 * H, 0.8 * H
    pl.poly([(hx0 - 2.2 * b, hy0 + 2), (cx, hy0 - 0.09 * H), (hx1 + 2.2 * b, hy0 + 2)], "g_fell_dark_a", width=2.6 * s, offset=(1.2, 0.8), jitter=0.6)
    for k in range(5):
        x = hx0 + (hx1 - hx0) * (k + 0.5) / 5
        pl.line([(x - 40 * s, hy0 - 0.03 * H), (x + 40 * s, hy0 - 0.03 * H)], "slate", 2)
    pl.poly([(hx0, hy0), (hx1, hy0), (hx1, hy1), (hx0, hy1)], "#DCE7F2", key=None, offset=(0, 0), jitter=0)
    for k in range(1, 12):  # the back wall: courses of pale stone in running bond, joints near the stone's value
        y = hy0 + (hy1 - hy0) * k / 12
        pl.line([(hx0 + 4, y), (hx1 - 4, y)], "#CFDBEC", 2)
        for j in range(n // 2 + 1):
            xx = hx0 + (j * 2 + (k % 2)) * b
            if hx0 < xx < hx1:
                pl.line([(xx, y - (hy1 - hy0) / 12), (xx, y)], "#CFDBEC", 2)
    for wall_x in (hx0 - b, hx1):  # the side walls, a block thick
        for k in range(int((hy1 - hy0) / b)):
            block(pl, wall_x, hy0 + k * b, b, "slate", "moon", course=k, rng=rng, width=1.4)
    mid = hy0 + (hy1 - hy0) * 0.47
    for y in (mid, hy1):  # the floors: one course of slate slabs
        for j in range(n + 2):
            block(pl, hx0 - b + j * b, y, b, "slate", "moon", course=j, rng=rng, width=1.4)
    up, lo = mid, hy1
    # the upper floor: Wren's bunk (rest) under a madder blanket; Tansy's counter (trade); the larder's place
    bx0 = hx0 + 30 * s
    for j in range(4):
        block(pl, bx0 + j * b, up - b, b, "slate", "moon", course=j, rng=rng, width=1.4)
    pl.rrect((bx0 - 2 * s, up - b - 24 * fs, bx0 + 4 * b + 2 * s, up - b + 4 * fs), 8 * s, "rose", width=2.2 * s)
    pl.poly([(bx0 + 1.2 * b, up - b - 20 * fs), (bx0 + 4 * b + 4 * s, up - b - 20 * fs), (bx0 + 4 * b + 4 * s, up - 0.25 * b), (bx0 + 3.4 * b, up - 0.1 * b), (bx0 + 1.2 * b, up - b + 2 * fs)], "rose", width=2 * s, offset=(1, 0.6), jitter=0)
    for k in range(3):  # the quilt's carved squares
        pl.line([(bx0 + (1.8 + 0.7 * k) * b, up - b - 18 * fs), (bx0 + (1.8 + 0.7 * k) * b, up - b + 2 * fs)], "rose_lt", 2 * s)
    pl.rrect((bx0 + 6 * s, up - b - 42 * fs, bx0 + 56 * s, up - b - 18 * fs), 8 * s, "lilac", width=2 * s)
    for k in range(3):
        K.card_back(pl, bx0 + 100 * s + k * 4 * s, up - b - 82 * fs - k * 3 * s, 30 * s, s * 0.6)
    button(pl, bx0 + 2 * b, up - b - 120 * fs, "Rest", s * 0.85)
    tx1 = hx1 - 30 * s
    for j in range(5):  # Tansy's counter: salt blocks, one veined with salt-iron, a sea-glass top
        block(pl, tx1 - (j + 1) * b, up - b, b, "salt_iron" if j == 2 else ("crust" if j == 0 else "salt"), "moon", course=j, rng=rng, width=1.4)
    pl.poly([(tx1 - 5 * b - 4 * s, up - b - 10 * fs), (tx1 + 4 * s, up - b - 10 * fs), (tx1 + 4 * s, up - b), (tx1 - 5 * b - 4 * s, up - b)], "seaglass", width=2, offset=(0, 0), jitter=0)
    for k, g in enumerate(("ore", "coin", "bread", "slate")):
        glyph(pl, g, tx1 - 5 * b + 6 * s + k * 44 * s, up - b - 46 * fs, 34 * s)
    dashed_mount(pl, tx1 - 5 * b, up - b - 210 * fs, tx1, up - b - 70 * fs, s)  # Tansy's shelves, not raised
    button(pl, tx1 - 2.5 * b, up - b - 240 * fs, "Trade", s * 0.85)
    dashed_mount(pl, cx - 1.5 * b, up - 2 * b, cx + 1.5 * b, up, s)  # the larder, not raised
    # the lower floor: Keld's forge on the splinter's heat (white, a touch of gold, no flame), built of blocks
    fx = hx0 + 0.15 * (hx1 - hx0)
    for r in range(3):
        for j in range(3):
            if (r, j) != (1, 1):
                block(pl, fx - 1.5 * b + j * b, lo - (r + 1) * b, b, "slate", "moon", course=r + j, rng=rng, width=1.6)
    pl.rrect((fx - 0.5 * b, lo - 2 * b, fx + 0.5 * b, lo - b), 3 * s, "noon", width=1.6 * s, offset=(0, 0))
    glyph(pl, "splinter", fx - 12 * s, lo - 2 * b + 2 * s, 30 * s)
    rx = fx - 1.35 * b  # the ladder, read by the block: bluesilver, salt-iron, roots-metal on a slate shelf
    for j, m in enumerate(("bluesilver", "salt_iron", "roots_metal")):
        block(pl, rx + j * 0.92 * b, lo - 3.9 * b, 0.86 * b, m, "moon", rng=rng, width=1.6)
    pl.line([(rx - 6 * s, lo - 3.02 * b), (rx + 2.8 * b, lo - 3.02 * b)], "slate_dk", 5 * s)
    button(pl, fx, lo - 4.3 * b - 34 * fs, "Forge", s * 0.85)
    pl.figmask = Image.new("L", (W, H), 0)
    for name, xfrac in (("person.smith", 0.42), ("char.player.idle", 0.62)):
        sp = sprite(name, 270 * fs)
        x = hx0 + xfrac * (hx1 - hx0)
        K.stand(pl, sp, x, lo, True)
        pl.figmask.paste(sp.getchannel("A"), (round(x - sp.width / 2), round(lo - sp.height + 4)), sp.getchannel("A"))
    dashed_mount(pl, hx1 - 6 * b, lo - b, hx1 - 1 * b, lo, s)  # the workbench, not raised
    button(pl, hx1 - 3.5 * b, lo - 2.3 * b, "Raise", s * 0.85)
    # under the floor: the lampstone lantern, raised in Act 1, lighting the shaft below in green rings
    floor_rings(pl, cx, lo + 70 * fs, (0.3 * W, 0.2 * W), fs, "lit_ring")
    pl.line([(cx, lo + b), (cx, lo + b + 30 * fs)], "key", 3 * s)
    block(pl, cx - 0.5 * B, lo + b + 30 * fs, B, "lampstone", "glow", rng=rng)
    top_bar(pl, W, s, "The Hanging House", 0)
    button(pl, W - 100 * s, H - 46 * s, "Dig", s)
    return pl, []


def dashed_mount(pl, x0, y0, x1, y1, s):
    """A thing not raised yet: its blocks' places, dashed, with a plus."""
    for (ax, ay), (bx, by) in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))):
        n = max(1, int(math.hypot(bx - ax, by - ay) / (14 * s)))
        for k in range(0, n, 2):
            t0, t1 = k / n, min(1, (k + 1) / n)
            pl.line([(ax + (bx - ax) * t0, ay + (by - ay) * t0), (ax + (bx - ax) * t1, ay + (by - ay) * t1)], "lilac", 2.4 * s)
    pl.text(((x0 + x1) / 2, (y0 + y1) / 2), "+", 34 * s, "lilac", "rock", "mm")


# ---- main ------------------------------------------------------------------------------------------------------------

CAPTIONS = {
    "fight_fell": "Act 1, the Fell: night blue. Wren, a risen stone, lampstone set down with its green rings, an arrival unread past the light. " + CAPTION_TURN,
    "fight_salt": "Act 2, the Salt: cyan and sea-green under the brine's light. Wren behind a drystone wall of salt blocks, a salt-eel. " + CAPTION_TURN,
    "fight_noon": "Act 3, the Noon Hall: a white noon, gold at the caged sun, violet only in the gem-rock's shadow. Wren in lampstone's green, one of the heat-hungry, Stowe unread in the glare. " + CAPTION_TURN,
    "cross_section": "The run: Act 1's layer as a dig grid of blocks. Wren's tunnel is blocks taken out; her light shows the blocks beside it (bluesilver, lampstone, what each cell holds); the rest is unread.",
    "home": "The home: the Hanging House raised in blocks in the well. Bunk, Keld's forge, Tansy's counter, the lampstone lantern raised under the floor; dashed places for what is not raised yet. The ladder by the forge: bluesilver, salt-iron, roots-metal.",
}


def main():
    report = {"captions": CAPTIONS, "strengths": {k: v["why"] for k, v in kit.STRENGTHS.items()}, "screens": {}}
    for strength in kit.STRENGTHS:
        kit.set_strength(strength)
        CAST["strength"] = strength
        out = OUT / strength
        (out / "masks").mkdir(parents=True, exist_ok=True)
        for W, H in SIZES:
            for name, make in (("fight_fell", lambda: fight(1, W, H, strength)), ("fight_salt", lambda: fight(2, W, H, strength)),
                               ("fight_noon", lambda: fight(3, W, H, strength)), ("cross_section", lambda: cross_section(W, H, strength)),
                               ("home", lambda: home(W, H, strength))):
                pl, placed = make()
                path = out / f"{name}.{W}x{H}.png"
                pl.done().save(path)
                pl.figmask.save(out / "masks" / path.name)
                if getattr(pl, "arrival", None) is not None and pl.arrival.getbbox():
                    pl.arrival.save(out / "masks" / f"{name}.arrival.{W}x{H}.png")
                words = [w for t in pl.texts for w in str(t).replace("·", " ").split() if any(ch.isalpha() for ch in w)]
                report["screens"][f"{strength}/{path.name}"] = {"words_at_rest": len(words), "words": words, "placed": placed}
                print(f"{strength}/{path.name}: {len(words)} words at rest")
        for act, key in ((1, "fell"), (2, "salt"), (3, "noon")):  # each place's ground alone, as a plate
            pl, _ = fight(act, 1440, 900, strength, bare=True)
            pl.done().save(out / f"ground_{key}.1440x900.png")
    kit.set_strength("picked")
    CAST["strength"] = "picked"
    (OUT / "screens.json").write_text(json.dumps(report, indent=1, ensure_ascii=False) + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
