#!/usr/bin/env python3
"""Composes the diorama's screens (T6 r4, draft-2) from its rendered pictures and its drawn parts.

Each screen is laid out in a design space 1440 high (2560 wide for 16:9, 1920 wide for 4:3) and written at the size
grid's largest and smallest sizes, 2560x1440 and 1024x768, into ../screens/, with each screen's figure mask (white
figures on black) in ../screens/masks/ under the same name, and where each figure stands in placements.json.

Figures stand where the slice's client stands them: the hero's box and the foes' centres at each size are the client's
own, as photographed in art-runs/yard-delve/final/print/screens/screens.json (frames fell-row, salt-row, hall-8-row).
Every figure is drawn at one voxel size, so the cast's heights are their models' heights.

    python3 compose.py
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from kit import KEY, WHITE, bar, button, card, chip, cube, hexc, mix, shade, text, token

HERE = Path(__file__).resolve().parent
BUILT = HERE.parent
RAW = BUILT / "raw"
OUT = BUILT / "screens"
H = 1440
SIZES = {"2560x1440": 2560, "1024x768": 1920}  # output size -> design width
FEET = 734
# the client's stage at 2560x1440 (16:9) and at 1024x768 scaled into the 1920-wide design (4:3)
STAND = {2560: {"hero": 502, "e1": 1240, "e2": 1622, "arrival": 2282},
         1920: {"hero": 349, "e1": 917, "e2": 1217, "arrival": 1765}}
HERO_H = 480

_cache = {}


def picture(name):
    if name not in _cache:
        im = Image.open(RAW / f"{name}.png").convert("RGBA")
        box = im.getchannel("A").point(lambda a: 255 if a > 127 else 0).getbbox()
        _cache[name] = im.crop(box)
    return _cache[name]


def voxel_k():
    return HERO_H / picture("char.player.idle").height


def dim_with_rim(fig, night, rim, t=0.5, width=4):
    """A foe the dark keeps: its colours taken toward the night, with a thin moonlit rim so its outline holds."""
    a = np.asarray(fig).astype(float)
    rgb = a[..., :3] * (1 - t) + np.array(night) * t
    out = np.dstack([rgb, a[..., 3]]).astype(np.uint8)
    im = Image.fromarray(out, "RGBA")
    alpha = fig.getchannel("A")
    grown = alpha.filter(ImageFilter.MaxFilter(2 * width + 1))
    ring = Image.fromarray(np.clip(np.asarray(grown).astype(int) - np.asarray(alpha).astype(int), 0, 255).astype(np.uint8))
    halo = Image.new("RGBA", fig.size, rim + (0,))
    halo.putalpha(ring.point(lambda v: int(v * 0.85)))
    base = Image.new("RGBA", fig.size, (0, 0, 0, 0))
    base.alpha_composite(halo)
    base.alpha_composite(im)
    return base


class Screen:
    def __init__(self, dw, bg, x0=0, deep=(28, 40, 80)):
        self.dw = dw
        src = Image.open(RAW / f"{bg}.png").convert("RGBA")
        self.img = Image.new("RGBA", (dw, H), deep + (255,))
        self.img.alpha_composite(src.crop((x0, 0, x0 + dw, H)))
        self.mask = Image.new("L", (dw, H), 0)
        self.d = ImageDraw.Draw(self.img)
        self.placed = []
        self.deep = deep

    def figure(self, name, cx, feet, scale=1.0, hidden=None, flip=False):
        fig = picture(name)
        k = voxel_k() * scale
        fig = fig.resize((max(1, int(fig.width * k)), max(1, int(fig.height * k))), Image.LANCZOS)
        if flip:
            fig = fig.transpose(Image.FLIP_LEFT_RIGHT)
        if hidden is not None:
            fig = dim_with_rim(fig, *hidden)
        x, y = int(cx - fig.width / 2), int(feet - fig.height)
        self.img.alpha_composite(fig, (x, y))
        self.mask.paste(255, (x, y), fig.getchannel("A").point(lambda a: 255 if a > 127 else 0))
        self.placed.append({"picture": name, "x": x, "y": y, "w": fig.width, "h": fig.height, "hidden": hidden is not None})
        self.d = ImageDraw.Draw(self.img)
        return x, y, fig.width, fig.height

    def slab(self, box, col, alpha=215, radius=10):
        layer = Image.new("RGBA", self.img.size, (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.rounded_rectangle(box, radius=radius, fill=col + (alpha,), outline=KEY + (255,), width=3)
        self.img.alpha_composite(layer)
        self.d = ImageDraw.Draw(self.img)

    def topbar(self, hp, hpmax, ore, deck, place):
        d = self.d
        self.slab((0, 0, self.dw, 58), self.deep, 235, 0)
        chip(d, 22, 10, 38, "health", None, (224, 80, 126))
        text(d, (72, 29), f"{hp}/{hpmax}", 30, WHITE, "lm")
        chip(d, 250, 10, 38, "ore", None, (79, 150, 210))
        text(d, (300, 29), str(ore), 30, WHITE, "lm")
        chip(d, 380, 10, 38, "deck", None, (110, 120, 170))
        text(d, (430, 29), str(deck), 30, WHITE, "lm")
        text(d, (self.dw - 30, 29), place, 30, WHITE, "rm")

    def panel(self, x, y, w, hp, hpmax, chips, colour):
        self.slab((x, y, x + w, y + 78), self.deep, 200)
        bar(self.d, x + 16, y + 12, w - 32, 22, hp / hpmax, colour, shade(self.deep, 1.4), f"{hp}/{hpmax}")
        cx = x + 16
        for kind, n, c in chips:
            cx += chip(self.d, cx, y + 44, 28, kind, n, c) + 14

    def save(self, name, size, meta):
        w, h = map(int, size.split("x"))
        OUT.mkdir(parents=True, exist_ok=True)
        (OUT / "masks").mkdir(exist_ok=True)
        f = f"{name}.{size}.png"
        self.img.convert("RGB").resize((w, h), Image.LANCZOS).save(OUT / f)
        self.mask.resize((w, h), Image.LANCZOS).point(lambda v: 255 if v > 127 else 0).save(OUT / "masks" / f)
        s = w / self.dw
        meta[f] = [{**p, "x": round(p["x"] * s), "y": round(p["y"] * s), "w": round(p["w"] * s), "h": round(p["h"] * s)} for p in self.placed]


# ----------------------------------------------------------------------------------------------------------------
# the fights

PLACES = {
    "meadow": dict(bg="bg.meadow.night", name="The Long Meadow", deep=(64, 40, 110), stone=(98, 120, 168),
                   night=(30, 52, 104), rim=(214, 230, 255),
                   foes=[("delve_stone", "e1", None, ("strike", 11)), ("delve_stone", "e2", "dark", ("hidden", None))],
                   arrival="delve_stone",
                   chips=[[("night", None, (64, 80, 150)), ("rime", 2, (110, 170, 210))], [("night", None, (64, 80, 150))]],
                   hp=[(28, 28), (28, 28)]),
    "caves": dict(bg="bg.caves.stair", name="The King's Stair", deep=(100, 40, 100), stone=(70, 132, 128),
                  night=(16, 60, 72), rim=(170, 250, 230),
                  foes=[("delve_eel", "e1", None, ("strike", 10)), ("delve_eel", "e2", None, ("guard", 10))],
                  arrival="delve_eel",
                  chips=[[("ravenous", 3, (106, 64, 184))], [("ravenous", 3, (106, 64, 184))]],
                  hp=[(40, 40), (31, 40)]),
    "country": dict(bg="bg.country.hall", name="The Old Country", deep=(20, 84, 90), stone=(122, 98, 184),
                    night=(40, 32, 90), rim=(230, 220, 255),
                    foes=[("delve_hungry", "e1", None, ("reach", 17)), ("delve_stowe", "e2", None, ("call", 3))],
                    arrival=None, cast=0.9,
                    chips=[[("rise", 4, (120, 150, 80))], [("guard", 24, (90, 110, 170))]],
                    hp=[(110, 110), (300, 300)]),
}

HAND = [("Pick", "card.delve_pick", 1, "strike", 6, "common"),
        ("Lampstone", "card.delve_lamp", 1, "light", None, "uncommon"),
        ("Drystone Wall", "card.delve_wall", 2, "guard", 9, "common"),
        ("Chisel", "card.delve_chisel", 1, "strike", 14, "rare"),
        ("Pick", "card.delve_pick", 1, "strike", 6, "common")]


def course(s, x, y, blocks, laid):
    """The course: a row of blocks in the place's stone; a laid card stands on as many blocks as it is wide."""
    bs = 118
    for i in range(blocks):
        cube(s.d, x + i * bs, y, bs, 96, s.stone, depth=18)
    for (start, width, name, pic, kind, n, rar) in laid:
        cw = width * bs - 16
        card(s.img, x + start * bs + 8, y - 178, cw, 170, name, picture(pic) if pic else None, width, kind, n, rar)
        s.d = ImageDraw.Draw(s.img)
    return x + blocks * bs


def fight(key, size):
    P = PLACES[key]
    dw = SIZES[size]
    st = STAND[dw]
    s = Screen(dw, P["bg"], 0, P["deep"])
    s.stone = P["stone"]
    cast = P.get("cast", 1.0)
    feet = FEET
    hx, hy, hw, hh = s.figure("char.player.idle", st["hero"], feet, cast)
    boxes = []
    for (fid, slot, dark, intent) in P["foes"]:
        hidden = (P["night"], P["rim"]) if dark else None
        boxes.append((s.figure(f"char.{fid}.idle", st[slot], feet - (8 if fid == "delve_stowe" else 0), cast, hidden), dark, intent))
    if P["arrival"]:
        s.figure(f"char.{P['arrival']}.idle", st["arrival"], feet - 36, 0.42 * cast, (P["night"], (240, 250, 255), 0.4, 5))
        token(s.d, st["arrival"], feet - 36 - int(picture(f"char.{P['arrival']}.idle").height * voxel_k() * 0.42) - 14, 46, "eyes", 1, P["night"])
    for (x, y, w, h), dark, (kind, n) in boxes:
        token(s.d, x + w / 2, max(120, y - 18), 64, kind, n, (52, 60, 110) if dark else (40, 46, 96), dim=bool(dark))
    # status panels under the figures
    s.panel(hx + hw // 2 - 150, 748, 300, 52, 70, [("guard", 6, (90, 110, 170))], (224, 80, 126))
    for i, ((x, y, w, h), dark, _) in enumerate(boxes):
        hp, hpmax = P["hp"][i]
        s.panel(int(x + w / 2 - 150), 748, 300, hp, hpmax, P["chips"][i], (106, 190, 120))
    s.topbar(52, 70, 3, 14, P["name"])
    # the course and the Work, then the hand on the ground's cut face
    cx0 = int(dw * 0.09)
    end = course(s, cx0, 1006, 5, [(0, 2, "Drystone Wall", "card.delve_wall", "guard", 9, "common"),
                                    (2, 1, "Pick", "card.delve_pick", "strike", 6, "common")])
    button(s.d, end + 50, 1006, 250, 96, "Work", (224, 80, 126))
    s.slab((int(dw * 0.06), 1146, int(dw * 0.94), 1432), P["deep"], 190, 14)
    cw, ch, gap = 200, 270, 24
    hx0 = int(dw / 2 - (len(HAND) * (cw + gap) - gap) / 2)
    for i, (name, pic, cost, kind, n, rar) in enumerate(HAND):
        card(s.img, hx0 + i * (cw + gap), 1158, cw, ch, name, picture(pic), cost, kind, n, rar)
    s.d = ImageDraw.Draw(s.img)
    chip(s.d, int(dw * 0.075), 1380, 40, "deck", 9, (110, 120, 170))
    chip(s.d, int(dw * 0.88), 1380, 40, "stone", 4, (90, 96, 130))
    return s


# ----------------------------------------------------------------------------------------------------------------
# the run: the meadow's layer, Wren at the end of her tunnel, three ways on lit, the rest shut

def run(size):
    dw = SIZES[size]
    x0 = 0 if dw == 2560 else 300
    s = Screen(dw, "bg.run.meadow", x0, (64, 40, 110))
    cell = lambda c, r: (320 + 185.6 * c - x0, 319.7 + 183.8 * r)  # noqa: E731  (the layer's cells, gen_props.py)
    x, y = cell(5, 3)
    s.figure("char.player.idle", x + 93, y + 178, 0.36)
    ways = [((6, 3), "eyes", 2, (40, 46, 96)), ((5, 4), "ore", None, (40, 70, 120)), ((4, 3), "chest", None, (60, 60, 90))]
    for (c, r), kind, n, col in ways:
        cx, cy = cell(c, r)
        s.d.rectangle([cx + 4, cy + 4, cx + 182, cy + 180], outline=(214, 255, 230), width=6)
        token(s.d, cx + 93, cy + 72, 54, kind, n, col)
    # the harder way: marked and its pay shown before it is chosen
    cx, cy = cell(6, 3)
    cube(s.d, cx + 20, cy + 104, 146, 54, (232, 201, 90), depth=10)
    text(s.d, (cx + 93, cy + 131), "harder", 30, (40, 30, 20), "mm")
    chip(s.d, cx + 196, cy + 30, 44, "deck", 1, (110, 120, 170))
    chip(s.d, cx + 196, cy + 90, 44, "ore", 2, (79, 150, 210))
    # the pack, down the left
    if dw == 2560:
        s.slab((24, 400, 290, 900), (64, 40, 110), 220)
        for i, (kind, n, c) in enumerate([("ore", 3, (79, 150, 210)), ("stone", 5, (110, 120, 150)), ("light", 2, (120, 200, 160)), ("bread", 2, (190, 150, 110))]):
            chip(s.d, 60, 440 + i * 110, 70, kind, n, c)
    s.topbar(52, 70, 3, 14, "The Long Meadow")
    return s


# ----------------------------------------------------------------------------------------------------------------
# the home: the house by day, Keld at her forge, Wren at the door

def home(size):
    dw = SIZES[size]
    x0 = 0 if dw == 2560 else 320
    s = Screen(dw, "bg.house.day", x0, (64, 40, 110))
    kh = 13 / 24.70  # the house's world pixels a voxel over the figures' raw pixels a voxel: one voxel size
    sc = kh / voxel_k()
    s.figure("char.player.idle", 1180 - x0, 968, sc)
    s.figure("char.smith.idle", 1540 - x0, 968, sc)
    labels = [("Rest", (90, 110, 170)), ("Forge", (63, 116, 200)), ("Build", (46, 138, 110)), ("Trade", (160, 90, 150)), ("Dig on", (224, 80, 126))]
    bw, gap = 300, 40
    bx = int(dw / 2 - (len(labels) * (bw + gap) - gap) / 2)
    for i, (label, c) in enumerate(labels):
        button(s.d, bx + i * (bw + gap), 1250, bw, 110, label, c)
    s.topbar(52, 70, 3, 14, "Home")
    return s


def main():
    meta = {}
    for size in SIZES:
        for key in PLACES:
            fight(key, size).save(f"fight.{key}", size, meta)
        run(size).save("run.meadow", size, meta)
        home(size).save("home", size, meta)
    (OUT / "placements.json").write_text(json.dumps(meta, indent=1) + "\n")
    print("wrote", len(meta), "screens to", OUT)


if __name__ == "__main__":
    main()
