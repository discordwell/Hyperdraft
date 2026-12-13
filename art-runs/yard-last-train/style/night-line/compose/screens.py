"""The kept style's composed screens: a fight in each act's place, the run between fights (the Devil's chart), the
home (the cab), the two steps beyond (L138), the long train, and three story pictures as they are shown.

  python3 screens.py      writes ../screens/<n>-<name>.<W>x<H>.png, ../screens/masks/<same name>, ../screens/screens.json,
                          ../screens/train.fit.json and ../scenes/<n>-<name>.<W>x<H>.png

Every picture on a screen is a kept final (art-runs/yard-last-train/final/night-line, from `pnpm art:finals`); every
other part is drawn in code (kit.py, parts.py, chart.py). A place's plate fills the screen, cover-cropped, so its
rail is on row RAIL of every screen (plates.py). The furniture (run bar, plates, hand, gauge, end turn) stands in the
shell's design box, 1024 by 768 to 1440 by 900 scaled to fit.

A fight (the packet, "The fight"): the train side-on along the line, heading screen-left, the engine at the left and
the caboose at the right, each installed card seen in its carriage (LN222); Daisy whole on the engine's open
footplate; foes alongside on the open ground under the line, a foe aboard on a car; each figure's plate under its feet
and its intent over its head; the hand, whole, under it all.

The layout is this stage's mock: the mechanic (T3) and the client (T7) own the turn's furniture, and every number,
card text and car order is a stand-in. The mask beside a screen holds each figure's own alpha, white on black.
"""
import json
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kit import ASH, BLUE_FIRE, BONE, INK_FOE, INK_ON_PANEL, INK_TRAIN, LEMON, LEMON_WHITE, LILAC, LIME_MOON, PANEL, PLUM_LINE, RASPBERRY, ROLE, SLATE_MID, STEEL, STYLE, FINAL, alpha_box, crop_alpha, design_box, final, flat_panel, font, glow, hexc, mix, scaled, text  # noqa: E402
import chart as chart_  # noqa: E402
import parts  # noqa: E402
from plates import RAIL  # noqa: E402

HERE = Path(__file__).resolve().parent
OUT, SCENES = STYLE / "screens", STYLE / "scenes"
SIZES = [(2560, 1440), (1024, 768)]  # the size grid's largest and smallest
MANIFEST = json.loads((FINAL / "manifest.json").read_text())["characters"]
TRAIN = json.loads((HERE / "train.json").read_text())  # read off the engine's picture: its footplate, stack and tender

# The fight's rows, as the packet gives them.
BAND = 214          # the hand's band, in design px (the client template's, harness/scaffold/client/table.tsx)
FOE = 0.212         # a foe alongside, as a share of the screen's height: over half the figure band at every size
ENGINE_MOST = 0.20  # the engine's height at the train's largest size, as a share of the screen's height
CAR = 0.42          # a car's length, coupler to coupler, as a share of the engine and tender's
GAP = 0.012         # a coupling, as a share of the engine and tender's length
EDGE = 0.012        # the margin at each end of the train, as a share of the screen's width

PLATE = {1: "bg.low_country.line", 2: "bg.steerworks.flats", 3: "bg.over_the_moon.trestles"}
SMOKE = {1: (mix(LILAC, SLATE_MID, .45), hexc("#f2c3dc")), 2: (hexc("#dfe7f5"), BLUE_FIRE), 3: (hexc("#9fc4a8"), LIME_MOON)}

# The owner's card names (LN216, LN217), kept as given. 2026-12-13, LN216: Coal Shovel's and Steam Hammer's words and
# numbers are the owner's own ("Generate 2 Heat.", "Spend 2 Heat to deal 12 damage."). Every other line, every cost
# and every installed line is a stand-in for T3's, shortened to fit a card's face.
CARDS = {
    "coal_shovel": ("Coal Shovel", 1, "Generate 2 Heat.", "Each turn: generate 2 Heat.", "common", "heat"),
    "steam_hammer": ("Steam Hammer", 2, "Spend 2 Heat to deal 12 damage.", "Each turn: spend 2 Heat, deal 12.", "uncommon", "hit"),
    "dining_car": ("Dining Car", 1, "Draw 2 cards.", "Third draw each turn: gain 1 energy.", "uncommon", "draw"),
    "runaway_boiler": ("Runaway Boiler", 2, "Double your Heat.", "Each turn: double Heat. Take 1 per 5 left.", "rare", "heat"),
    "coupling_rod": ("Coupling Rod", 1, "Swap two cars. Fire both.", "Each turn: swap with the car ahead.", "rare", "train"),
    "double_shift": ("Double Shift", 1, "Fire a car again.", "Each turn: fire the car ahead again.", "uncommon", "train"),
}
HAND = ["coal_shovel", "steam_hammer", "dining_car", "runaway_boiler", "coupling_rod"]
FITTINGS = ["relic.headlamp", "relic.bell", "relic.big_whistle"]
# What each installed carriage will do when its turn to fire comes (stand-ins from the owner's examples, LN216, LN217).
CAR_DOES = {
    "car_coal_shovel": ("heat", 2), "car_steam_hammer": ("hit", 12), "car_salvage_crew": ("deck", 1), "car_dining_car": ("energy", 1),
    "car_runaway_boiler": ("heat", None), "car_double_shift": ("up", None), "car_dead_mans_switch": ("up", None), "car_coupling_rod": ("up", None),
}
FIT = {}  # each fight's train as it was fitted, for train.fit.json


def cover(pic, W, H, zoom=1.0):
    """The picture filling the screen, cut at its sides. `zoom` over 1 draws it larger, its bottom edge kept."""
    k = max(W / pic.width, H / pic.height) * zoom
    p = pic.resize((round(pic.width * k), round(pic.height * k)), Image.LANCZOS)
    x, y = (p.width - W) // 2, p.height - H
    return p.crop((x, y, x + W, y + H))


class Screen:
    def __init__(self, W, H, base):
        self.W, self.H = W, H
        self.im = base.convert("RGB")
        self.mask = Image.new("L", (W, H), 0)
        self.box, self.k = design_box(W, H)
        self.u = H / 1000
        self.rail = RAIL * H
        self.band_top = H - BAND * self.k
        self.feet = self.band_top - 28 * self.k
        self.boxes = {}

    @property
    def d(self):
        return ImageDraw.Draw(self.im)

    def put(self, sprite, x, y, figure=True):
        self.im.paste(sprite, (round(x), round(y)), sprite)
        if figure:
            self.mask.paste(255, (round(x), round(y)), sprite.getchannel("A").point(lambda v: 255 if v > 127 else 0))

    def shadow(self, cx, y, w):
        m = Image.new("L", (self.W, self.H), 0)
        ImageDraw.Draw(m).ellipse([cx - w / 2, y - w * .05, cx + w / 2, y + w * .05], fill=255)
        glow(self.im, m, PLUM_LINE, .35, 4 * self.u)

    def figure(self, cid, pose, cx, feet, height, shadow=True):
        """A figure by its manifest: its idle `height` px tall, its anchor at cx, its baseline at feet. Returns its box."""
        m = MANIFEST[cid]
        idle = final(f"char.{cid}.idle")
        ib = alpha_box(idle)
        k = height / (ib[3] - ib[1])
        sp = scaled(final(f"char.{cid}.{pose}"), k)
        x, y = cx - m["anchor"] * k, feet - m["baseline"] * k
        b = alpha_box(sp)
        if shadow:
            self.shadow(x + (b[0] + b[2]) / 2, feet, (b[2] - b[0]) * .9)
        self.put(sp, x, y)
        return (x + b[0], y + b[1], x + b[2], y + b[3])

    def vehicle(self, cid, pose, x, length):
        """A vehicle on the rail, its idle's left end at x and its idle `length` px long. Every pose of it is drawn at
        the idle's scale from the idle's place, so a car firing does not move. Returns its idle's box."""
        m = MANIFEST[cid]
        idle = final(f"char.{cid}.idle")
        ib = alpha_box(idle)
        k = length / (ib[2] - ib[0])
        sp = scaled(final(f"char.{cid}.{pose}"), k)
        self.put(sp, x - ib[0] * k, self.rail - m["baseline"] * k)
        return (x, self.rail - (m["baseline"] - ib[1]) * k, x + length, self.rail)

    def train(self, cars, act, name, engine="engine", poses=None, ahead=0.0):
        """The train along the line, heading screen-left: the engine's cowcatcher at the left, each car coupled on
        behind it, the last of `cars` at the right. Fitted to the width (the packet, "The train's fit"). `ahead`
        leaves that share of the width clear in front of the cowcatcher for a foe on the line."""
        poses = poses or {}
        eng = final(f"char.{engine}.idle")
        eb = alpha_box(eng)
        aspect = (eb[2] - eb[0]) / (eb[3] - eb[1])
        most = ENGINE_MOST * self.H * aspect
        units = 1 + len(cars) * (CAR + GAP)
        room = self.W * (1 - 2 * EDGE - ahead)
        ew = min(most, room / units)
        x = self.W * (EDGE + ahead) + (room - ew * units) / 2
        # smoke first, behind everything on the line
        st = TRAIN["stack"]
        eh = ew / aspect
        self.smoke((x + st[0] * ew, self.rail - eh + st[1] * eh), 0.6 * self.W, act)
        boxes = {"engine": self.vehicle(engine, "idle", x, ew)}
        x += ew + GAP * ew
        for i, cid in enumerate(cars):
            boxes[(i, cid)] = self.vehicle(cid, poses.get(i, "idle"), x, CAR * ew)
            x += (CAR + GAP) * ew
        self.boxes = boxes
        self.cars = cars
        self.daisy(poses.get("daisy", "idle"))
        FIT[f"{name}.{self.W}x{self.H}"] = {"cars": len(cars), "engine_height_px": round(eh), "engine_height_share": round(eh / self.H, 4), "car_length_px": round(CAR * ew), "fitted": ew < most}
        return boxes

    def daisy(self, pose):
        """Daisy whole on the engine's open footplate, her own figure stood on the engine: her hooves on its deck."""
        x0, y0, x1, y1 = self.boxes["engine"]
        ew, eh = x1 - x0, y1 - y0
        dx0, dx1, dy = TRAIN["deck"]
        self.figure("player", pose, x0 + (dx0 + dx1) / 2 * ew, y0 + dy * eh, TRAIN["cow"] * eh, shadow=False)

    def herd_on_tender(self):
        """The herd aboard, riding on the tender's coal (story 4: the damned ride in the open)."""
        x0, y0, x1, y1 = self.boxes["engine"]
        ew, eh = x1 - x0, y1 - y0
        t0, t1 = TRAIN["tender"]
        self.figure("herd", "idle", x0 + (t0 + t1) / 2 * ew, y0 + TRAIN["coal_top"] * eh, TRAIN["cow"] * eh * .9, shadow=False)

    def smoke(self, stack, length, act):
        """The engine's smoke: soft billows streaming back to the right from the stack, in the act's own colour, with
        lemon sparks."""
        u = self.u
        body_c, under_c = SMOKE[act] if isinstance(act, int) else act
        rnd = random.Random(3)
        sx, sy = stack
        body = Image.new("L", self.im.size, 0)
        under = Image.new("L", self.im.size, 0)
        bd, ud = ImageDraw.Draw(body), ImageDraw.Draw(under)
        n = 22
        for i in range(n):
            t = i / (n - 1)
            x = sx + t * length
            y = sy - 34 * u * math.sqrt(t) * 3 - rnd.uniform(0, 26) * u * t
            r = (20 + 84 * t) * u * rnd.uniform(.85, 1.15)
            a = round(255 * (1 - t) ** .9)
            bd.ellipse([x - r, y - r, x + r, y + r], fill=a)
            ud.ellipse([x - r * .8, y + r * .1, x + r * .8, y + r * 1.0], fill=a)
        glow(self.im, body, body_c, .95, 5 * u)
        glow(self.im, under, under_c, .5, 9 * u)
        sparks = Image.new("L", self.im.size, 0)
        spd = ImageDraw.Draw(sparks)
        for _ in range(36):
            t = rnd.uniform(0, .6)
            x = sx + t * length + rnd.uniform(-20, 20) * u
            y = sy - rnd.uniform(0, 120) * u * (0.3 + t)
            r = rnd.uniform(1.2, 3.0) * u
            spd.ellipse([x - r, y - r, x + r, y + r], fill=255)
        glow(self.im, sparks, LEMON, .9, 2.5 * u)
        glow(self.im, sparks, LEMON_WHITE, 1.0, 0)

    def speed(self, seed):
        """The ground streaming by: a few long pale streaks on the open ground, drawn behind the figures."""
        rnd = random.Random(seed)
        m = Image.new("L", self.im.size, 0)
        md = ImageDraw.Draw(m)
        top = self.rail + 40 * self.u
        for _ in range(9):
            y = rnd.uniform(top, self.band_top - 10 * self.u)
            x = rnd.uniform(0, self.W)
            L = rnd.uniform(.08, .2) * self.W
            md.line([(x, y), (x + L, y)], fill=110, width=max(1, round(2 * self.u)))
        glow(self.im, m, LEMON_WHITE, .5, 1.5 * self.u)

    def car_chips(self, fired=0):
        """Over each installed carriage, what it will do as its turn comes; under it, its place in the firing order,
        1 nearest the locomotive. The next to fire is ringed in lemon and its number lit (Q-order-14)."""
        probe = ImageDraw.Draw(Image.new("RGB", (1, 1)))
        k = self.k
        n = 0
        for (i, cid) in [b for b in self.boxes if b != "engine"]:
            if cid in ("car_caboose",):
                continue
            x0, y0, x1, y1 = self.boxes[(i, cid)]
            cx = (x0 + x1) / 2
            if cid != "car_empty":
                n += 1
                nxt = n == fired + 1
                parts.order_number(self.d, cx, self.rail + 17 * k, n, k, lit=nxt)
                if cid in CAR_DOES:
                    g, num = CAR_DOES[cid]
                    w = parts.chip(probe, 0, 0, g, num, k * .85)
                    done = n <= fired
                    parts.chip(self.d, cx - w / 2, y0 - 32 * k, g, num, k * .85, line=LEMON if nxt else parts.PANEL_LINE, colour=mix(INK_ON_PANEL, PANEL, .5) if done else INK_ON_PANEL)

    def target(self, box):
        """The carriage an intent names: lemon corner brackets round it."""
        d = self.d
        x0, y0, x1, y1 = box
        p = 4 * self.k
        x0, y0, x1, y1 = x0 - p, y0 - p, x1 + p, y1 + p
        L = min(x1 - x0, y1 - y0) * .28
        w = max(2, round(3 * self.k))
        for (cx, cy, sx, sy) in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)):
            d.line([(cx, cy + sy * L), (cx, cy), (cx + sx * L, cy)], fill=LEMON, width=w)

    def foe(self, cid, pose, cx, hp, mx, intents, statuses=(), height=None, lift=0):
        """A foe alongside: on the open ground, its plate under its feet, its intent over its head."""
        k = self.k
        b = self.figure(cid, pose, cx, self.feet - lift, (height or FOE) * self.H)
        mid = (b[0] + b[2]) / 2
        parts.plate(self.d, mid, self.feet + 4 * k, 132 * k, hp, mx, k * .95, INK_FOE)
        sx = mid + 66 * k + 5 * k
        for g, n in statuses:  # beside the plate, never under it: the hand's band starts there
            sx = parts.chip(self.d, sx, self.feet + 4 * k - 1 * k, g, n, k * .72) + 4 * k
        parts.intents(self.d, mid, b[1] - 5 * k, intents, k)
        return b

    def aboard(self, cid, pose, car, hp, mx, intents, deck):
        """A foe aboard: on a car's deck or roof at the train's scale, its plate under its carriage."""
        k = self.k
        x0, y0, x1, y1 = self.boxes[car]
        ex0, ey0, ex1, ey1 = self.boxes["engine"]
        b = self.figure(cid, pose, (x0 + x1) / 2, y0 + deck * (y1 - y0), (ey1 - ey0) * .78, shadow=False)
        mid = (x0 + x1) / 2
        parts.plate(self.d, mid, self.rail + 9 * k, min(120 * k, (x1 - x0) * .95), hp, mx, k * .85, INK_FOE)
        parts.intents(self.d, (b[0] + b[2]) / 2, b[1] - 4 * k, intents, k * .85)
        return b

    def furniture(self, act, place, hp=52, block=6, heat=4, energy=(3, 3), hand=HAND):
        bx, by, bw, bh = self.box
        k = self.k
        parts.run_bar(self.im, 0, self.W, k, act, place, hp, 70, 86, 4, 18, [final(f) for f in FITTINGS])
        d = self.d
        # the train's plate, under the locomotive
        ex0, _, ex1, _ = self.boxes["engine"]
        parts.plate(d, (ex0 + ex1) / 2, self.rail + 9 * k, min(190 * k, (ex1 - ex0) * .8), hp, 70, k * .95, INK_TRAIN, block=block, statuses=[("heat", heat)])
        # the hand's band: energy and the draw pile at its left, end turn and the discard pile at its right
        top = self.band_top
        parts.gauge(d, bx + 62 * k, top + 66 * k, 40 * k, energy[0], energy[1], k)
        parts.pile(d, bx + 62 * k, top + 176 * k, 13, "Draw", k * .9)
        parts.whistle_button(d, bx + bw - 62 * k, top + 70 * k, k * .9)
        parts.pile(d, bx + bw - 62 * k, top + 176 * k, 4, "Discard", k * .9)
        # the hand, whole
        cards = [parts.card(final(f"card.{c}"), *CARDS[c][:5], k, CARDS[c][5]) for c in hand]
        n = len(cards)
        step = (parts.CARD[0] + 8) * k
        for i, c in enumerate(cards):
            cx = bx + bw / 2 + (i - (n - 1) / 2) * step
            self.im.paste(c, (round(cx - c.width / 2), round(top + 18 * k)), c)

    def caption(self, who, line):
        """A line said over a fight, in a flat band under the run bar."""
        k = self.k
        f = font(15 * k, "title")
        d = self.d
        w = d.textlength(f"{who}: {line}", font=f) + 28 * k
        x0, y0 = self.W / 2 - w / 2, 48 * k
        flat_panel(d, [x0, y0, x0 + w, y0 + 30 * k], r=8 * k, width=1.5 * k)
        text(d, (x0 + 14 * k, y0 + 15 * k), f"{who}:", f, LILAC, anchor="lm")
        text(d, (x0 + 14 * k + d.textlength(f"{who}: ", font=f), y0 + 15 * k), line, f, INK_ON_PANEL, anchor="lm")

    def save(self, name, out=OUT, record=None):
        out.mkdir(parents=True, exist_ok=True)
        f = f"{name}.{self.W}x{self.H}.png"
        self.im.save(out / f)
        if record is not None:
            (out / "masks").mkdir(exist_ok=True)
            self.mask.point(lambda v: 255 if v > 127 else 0).save(out / "masks" / f)
            record.append(f)
        return f


def stage(W, H, act, seed):
    s = Screen(W, H, cover(final(PLATE[act]).convert("RGB"), W, H))
    s.speed(seed)
    return s


def low_country(W, H, record):
    """*The Brand Crew*, Aboard: a brand hand on the free flatcar, his brand for the steam hammer's car; a second
    running alongside to climb on."""
    s = stage(W, H, 1, 11)
    cars = ["car_coal_shovel", "car_steam_hammer", "car_empty", "car_caboose"]
    b = s.train(cars, 1, "1-the-Low-Country-fight")
    s.car_chips()
    s.aboard("brand_hand", "attack", (2, "car_empty"), 18, 22, [("brand", 2, 1), ("car", None, 1)], deck=.5)
    s.target(b[(1, "car_steam_hammer")])
    s.foe("brand_hand", "idle", 0.62 * W, 22, 22, [("hit", 7, 1), ("board", None, 1)])
    s.furniture("Act 1", "The Low Country")
    s.save("1-the-Low-Country-fight", record=record)


def steerworks(W, H, record, beyond=False):
    """*Model One*, Alongside: two blows at the salvage car. The step beyond shows the train mid-fire (LN222, L138):
    the coal car has fired, the steam hammer is firing, and its blow lands on Model One."""
    s = stage(W, H, 2, 12)
    cars = ["car_coal_shovel", "car_steam_hammer", "car_salvage_crew", "car_dining_car", "car_caboose"]
    name = "7-one-beyond-the-train-fires" if beyond else "2-the-Steerworks-fight"
    if beyond:
        # the smoke takes the colour of the car that fired last: lemon, for Heat
        s_smoke = (mix(ROLE["heat"], hexc("#dfe7f5"), .35), LEMON_WHITE)
        b = s.train(cars, s_smoke, name, poses={0: "attack", 1: "attack", "daisy": "attack"})
        s.car_chips(fired=1)
        f = s.foe("model_one", "hit", 0.6 * W, 34, 46, [("hit", 6, 2), ("car", None, 1)], statuses=[("up", 2)])
        # the blow: a lemon burst and its number on the foe
        k = s.k
        cx, cy = f[0] + 10 * k, (f[1] + f[3]) / 2
        m = Image.new("L", s.im.size, 0)
        ImageDraw.Draw(m).ellipse([cx - 46 * k, cy - 46 * k, cx + 46 * k, cy + 46 * k], fill=255)
        glow(s.im, m, LEMON, .55, 14 * k)
        pts = []
        for i in range(16):
            r = (34 if i % 2 == 0 else 17) * k
            a = math.radians(i * 22.5 - 90)
            pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
        s.d.polygon(pts, fill=LEMON, outline=PLUM_LINE, width=max(2, round(2.5 * k)))
        text(s.d, (cx, cy), "12", font(22 * k, "bold"), PLUM_LINE, anchor="mm")
        s.target(b[(2, "car_salvage_crew")])
        s.furniture("Act 2", "The Steerworks", hp=41, block=0, heat=5, energy=(1, 3), hand=HAND[2:])
    else:
        b = s.train(cars, 2, name)
        s.car_chips()
        s.herd_on_tender()
        s.foe("model_one", "idle", 0.6 * W, 46, 46, [("hit", 6, 2), ("car", None, 1)], statuses=[("up", 2)])
        s.target(b[(2, "car_salvage_crew")])
        s.furniture("Act 2", "The Steerworks", hp=41, block=0, heat=7)
    s.save(name, record=record)


def over_the_moon(W, H, record, beyond=False):
    """*The Devil Himself*, Alongside: he rides beside the train, taller than the engine, his hand going for the
    footplate; a hound runs with him. The step beyond is the engine wholly Gothic (LN221, L138)."""
    s = stage(W, H, 3, 13)
    cars = ["car_coal_shovel", "car_runaway_boiler", "car_steam_hammer", "car_double_shift", "car_dining_car", "car_caboose"]
    name = "6-one-beyond-the-engine" if beyond else "3-Over-the-Moon-fight"
    b = s.train(cars, 3, name, engine="engine_gothic" if beyond else "engine")
    s.car_chips()
    s.herd_on_tender()
    # The same fight on both, so the engine is the one thing that differs: the rider at rest, taller than the engine.
    s.foe("devil_rider", "idle", 0.36 * W, 240, 300, [("hit", 14, 1)], statuses=[("brand", 3)], height=FOE * 1.12)
    s.foe("hound", "attack", 0.74 * W, 18, 22, [("hit", 9, 1), ("board", None, 1)], height=FOE * .62, lift=0)
    ex0, ey0, ex1, ey1 = b["engine"]
    d0, d1, dy = TRAIN["deck"]
    s.target((ex0 + d0 * (ex1 - ex0), ey0 + TRAIN["roof"] * (ey1 - ey0), ex0 + d1 * (ex1 - ex0), ey0 + dy * (ey1 - ey0)))
    s.caption("Buck", "He bought every one of us. Don't let him have us back.")
    s.furniture("Act 3", "Over the Moon", hp=33, block=12, heat=11)
    s.save(name, record=record)


def long_train(W, H, record):
    """The long train: the owner's eight example cards installed, and the caboose (LN216, LN217). The train is fitted
    to the width; the foes alongside keep their size."""
    s = stage(W, H, 1, 14)
    cars = ["car_coal_shovel", "car_runaway_boiler", "car_steam_hammer", "car_double_shift", "car_salvage_crew", "car_dining_car", "car_dead_mans_switch", "car_coupling_rod", "car_caboose"]
    b = s.train(cars, 1, "8-the-long-train")
    s.car_chips()
    s.foe("brand_hand", "idle", 0.42 * W, 22, 22, [("hit", 7, 1), ("board", None, 1)])
    s.foe("brand_hand", "attack", 0.72 * W, 14, 22, [("brand", 2, 1), ("car", None, 1)])
    s.target(b[(7, "car_coupling_rod")])
    s.furniture("Act 1", "The Low Country", hp=64, block=0, heat=9, hand=["steam_hammer", "coal_shovel", "double_shift"])
    s.save("8-the-long-train", record=record)


def run_page(W, H, record):
    box, k = design_box(W, H)
    s = Screen(W, H, chart_.chart(W, H, k, box))
    parts.run_bar(s.im, 0, W, k, "Act 1", "The Low Country", 52, 70, 86, 4, 18, [final(f) for f in FITTINGS])
    s.save("4-the-run", record=record)


def home(W, H, record):
    """The home: the cab, where every act opens; Clinker at the firebox, Daisy facing him, the call's line."""
    # The cab drawn a little large, its floor kept: the two stand on the floor, and the gauges sit above their heads.
    s = Screen(W, H, cover(final("panel.home_cab").convert("RGB"), W, H, zoom=1.1))
    bx, by, bw, bh = s.box
    k = s.k
    feet = 0.80 * H
    s.figure("stoker", "idle", 0.33 * W, feet, 0.20 * H)
    s.figure("player", "idle", 0.63 * W, feet, 0.30 * H)
    parts.run_bar(s.im, 0, W, k, "Act 1", "The Low Country", 70, 70, 0, 0, 12, [])
    d = s.d
    # the call's line (story 7.1; LN213 as the owner gave it)
    cy = by + bh - 92 * k
    flat_panel(d, [bx + 24 * k, cy, bx + bw - 276 * k, cy + 72 * k], r=10 * k, width=2 * k)
    text(d, (bx + 44 * k, cy + 20 * k), "Clinker", font(15 * k, "body"), LILAC, anchor="lm")
    line = "“Keep the boiler hot, pick up damned souls, and don't stop for anything.”"
    size = 14.5 * k
    while d.textlength(line, font=font(size, "title")) > bw - 340 * k:
        size -= .25 * k
    text(d, (bx + 44 * k, cy + 46 * k), line, font(size, "title"), INK_ON_PANEL, anchor="lm")
    for i, (label, primary) in enumerate((("Carry on", True), ("The chart", False))):
        x0 = bx + bw - 262 * k
        y0 = cy - 14 * k + i * 48 * k
        flat_panel(d, [x0, y0, x0 + 238 * k, y0 + 40 * k], r=8 * k, fill=PANEL, line=LEMON if primary else mix(PANEL, LILAC, .5), width=(3 if primary else 2) * k)
        text(d, (x0 + 119 * k, y0 + 20 * k), label, font(19 * k, "title"), INK_ON_PANEL, anchor="mm")
    s.save("5-the-home", record=record)


def scene(W, H, pic, who, line, name):
    """A story picture as it is shown: whole on the screen, its line under it on a flat band."""
    box, k = design_box(W, H)
    bx, by, bw, bh = box
    y0 = by + bh - 112 * k
    p = final(pic).convert("RGB")
    k_ = min(W / p.width, y0 / p.height)  # shown whole: the picture fits above its caption band
    p = p.resize((round(p.width * k_), round(p.height * k_)), Image.LANCZOS)
    base = Image.new("RGB", (W, H), PANEL)
    base.paste(p, ((W - p.width) // 2, round((y0 - p.height) / 2)))
    s = Screen(W, H, base)
    d = s.d
    if who:
        text(d, (W / 2, y0 + 26 * k), who, font(15 * k, "body"), LILAC, anchor="mm")
    text(d, (W / 2, y0 + (58 if who else 48) * k), line, font(22 * k, "title"), INK_ON_PANEL, anchor="mm")
    return s.save(name, out=SCENES)


def main():
    record = []
    for W, H in SIZES:
        low_country(W, H, record)
        steerworks(W, H, record)
        over_the_moon(W, H, record)
        run_page(W, H, record)
        home(W, H, record)
        over_the_moon(W, H, record, beyond=True)
        steerworks(W, H, record, beyond=True)
        long_train(W, H, record)
        # The owner's caption over the intro's first picture (LN210, 2026-12-13), every word his.
        scene(W, H, "panel.intro_road", None, "You are a cow and you died in a slaughterhouse", "1-intro-the-road-down")
        scene(W, H, "panel.devil_rides_up", "The Devil", "“Evening, ma'am. You're livestock, you know, not rolling stock.”", "2-the-Devil-rides-up")
        scene(W, H, "panel.act3_open", "Daisy", "“Then open her up.”", "3-the-burning-trestle")
    record.sort(key=lambda f: (f.split(".")[0], -int(f.split(".")[1].split("x")[0])))
    (OUT / "screens.json").write_text(json.dumps({"by": "art-runs/yard-last-train/style/night-line/compose/screens.py", "screens": record}, indent=1) + "\n")
    (OUT / "train.fit.json").write_text(json.dumps({"by": "art-runs/yard-last-train/style/night-line/compose/screens.py", "what": "each fight's train as it was fitted to the width: the engine's height and a car's length", "fights": FIT}, indent=1) + "\n")
    print("\n".join(record))


if __name__ == "__main__":
    main()
