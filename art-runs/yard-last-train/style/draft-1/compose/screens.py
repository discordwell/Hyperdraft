"""Style draft-1's composed screens: a fight in each act's place, the run between fights (the Devil's chart), the home
(the cab), and two story pictures as they are shown.

  python3 screens.py      writes ../screens/<n>-<name>.<W>x<H>.png, ../screens/masks/<same name>, screens.json,
                          and ../scenes/<n>-<name>.<W>x<H>.png

Every picture on a screen is this draft's final (../final, from finish.py); every other part is drawn in code (kit.py,
parts.py, grounds.py, chart.py). The stage fills the screen; the furniture (run bar, plates, hand, gauge, end turn)
stands in the shell's design box, 1024 by 768 to 1440 by 900 scaled to fit (packages/shell/src/layout/screens.ts).

A fight: the train side-on along the line, from the locomotive at the right to the caboose at the left, each installed
card seen in its carriage (LN222); Daisy at the cab window; foes alongside on the near ground, a foe aboard on a roof;
each figure's plate under its feet and its intent over its head as a glyph and a number; the hand under it all.

The layout is this stage's mock: the mechanic (T3) and the client (T7) own the turn's furniture, and every number,
card text and car order is a stand-in. The mask beside a screen holds each figure's own alpha, white on black.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kit import *  # noqa: E402,F401,F403
from kit import design_box, BONE, INK_FOE, INK_ON_PANEL, INK_TRAIN, LEMON, LEMON_WHITE, LILAC, PANEL, PLUM_LINE, ROSE, alpha_box, crop_alpha, final, flat_panel, font, glow, mix, scaled, text  # noqa: E402
import chart as chart_  # noqa: E402
import grounds  # noqa: E402
import parts  # noqa: E402

HERE = Path(__file__).resolve().parent
DRAFT = HERE.parent
OUT, SCENES = DRAFT / "screens", DRAFT / "scenes"
SIZES = [(2560, 1440), (1024, 768)]  # the size grid's largest and smallest
MANIFEST = json.loads((DRAFT / "final" / "manifest.json").read_text())["characters"]
TRAIN = json.loads((HERE / "train.json").read_text())  # read off the engine's picture: its cab window and stack
ENGINE_W = 0.35  # the engine and tender's length, as a share of the screen's width
GAP = 0.004      # a coupling, as a share of the screen's width

# The owner's card names (LN216, LN217), kept as given; the rules text is a stand-in for T3's.
HAND = [
    ("card.coal_shovel", "Coal Shovel", 1, "Gain 2 Heat.", "Each turn, gain 2 Heat.", "common", "heat"),
    ("card.steam_hammer", "Steam Hammer", 2, "Spend 2 Heat: deal 12 damage.", "Each turn, spend 2 Heat: deal 12.", "uncommon", "hit"),
    ("card.dining_car", "Dining Car", 1, "Draw 2 cards.", "Your third draw each turn: gain 1 energy.", "uncommon", "draw"),
    ("card.runaway_boiler", "Runaway Boiler", 2, "Double your Heat.", "Each turn, double your Heat; 1 damage per 5 left.", "rare", "heat"),
    ("card.coal_shovel", "Coal Shovel", 1, "Gain 2 Heat.", "Each turn, gain 2 Heat.", "common", "heat"),
]
FITTINGS = ["relic.headlamp", "relic.bell", "relic.big_whistle"]
# What each installed carriage will do when its turn to fire comes (stand-ins from the owner's examples, LN216, LN217).
CAR_DOES = {"car_coal_shovel": ("heat", 2), "car_steam_hammer": ("hit", 12), "car_salvage_crew": ("deck", 1), "car_dining_car": ("energy", 1)}


class Screen:
    def __init__(self, W, H, base):
        self.W, self.H = W, H
        self.im = base.convert("RGB")
        self.mask = Image.new("L", (W, H), 0)
        self.box, self.k = design_box(W, H)
        self.u = H / 1000

    @property
    def d(self):
        return ImageDraw.Draw(self.im)

    def put(self, sprite, x, y, figure=True):
        self.im.paste(sprite, (round(x), round(y)), sprite)
        if figure:
            self.mask.paste(255, (round(x), round(y)), sprite.getchannel("A").point(lambda v: 255 if v > 127 else 0))

    def shadow(self, cx, y, w):
        m = Image.new("L", (self.W, self.H), 0)
        ImageDraw.Draw(m).ellipse([cx - w / 2, y - w * .06, cx + w / 2, y + w * .06], fill=255)
        glow(self.im, m, PLUM_LINE, .4, 4 * self.u)

    def figure(self, cid, pose, cx, feet, height):
        """A figure by its manifest: its idle `height` px tall, its anchor at cx, its baseline at feet. Returns its box."""
        m = MANIFEST[cid]
        sp = final(f"char.{cid}.{pose}")
        idle_px = m["height"] * 1882
        k = height / idle_px
        sp = scaled(sp, k)
        x, y = cx - m["anchor"] * k, feet - m["baseline"] * k
        b = alpha_box(sp)
        self.shadow(x + (b[0] + b[2]) / 2, feet, (b[2] - b[0]) * .9)
        self.put(sp, x, y)
        return (x + b[0], y + b[1], x + b[2], y + b[3])

    def train(self, cars, rail):
        """The train along the line: the engine's nose at the right, its cars coupled on behind it. Returns each part's box."""
        eng = crop_alpha(final("char.engine.idle"))
        ew = ENGINE_W * self.W
        ke = ew / eng.width
        eng = scaled(eng, ke)
        x_front = 0.985 * self.W
        ex, ey = x_front - eng.width, rail - eng.height
        boxes = {"engine": (ex, ey, ex + eng.width, rail)}
        x = ex - GAP * self.W
        sprites = []
        for cid in cars:
            car = scaled(crop_alpha(final(f"char.{cid}.idle")), ke)
            x -= car.width
            sprites.append((car, x, rail - car.height))
            boxes[cid] = (x, rail - car.height, x + car.width, rail)
            x -= GAP * self.W
        # smoke first, behind everything on the line
        st = TRAIN["stack"]
        grounds.smoke(self.im, (ex + st[0] * eng.width, ey + st[1] * eng.height), length=0.55 * self.W, H=self.H)
        for car, cx, cy in sprites:
            self.put(car, cx, cy)
        self.put(eng, ex, ey)
        self.daisy_in_cab(eng, ex, ey)
        self.boxes = boxes
        return boxes

    def herd_on_tender(self):
        """The herd aboard, riding on the tender's coal (story 4: the damned ride on the tender, the roofs and the back car)."""
        x0, y0, x1, y1 = self.boxes["engine"]
        ew = x1 - x0
        herd = crop_alpha(final("char.herd.idle"))
        herd = scaled(herd, TRAIN["tender"][1] * ew * 1.15 / herd.width)
        cx = x0 + (TRAIN["tender"][0] + TRAIN["tender"][1] / 2) * ew
        self.put(herd, cx - herd.width / 2, y0 + TRAIN["coal_top"] * (y1 - y0) - herd.height * .92)

    def car_chips(self, cars):
        """Over each installed carriage, what it will do as its turn comes, in carriage order from the locomotive: the
        next to fire ringed in lamp-lemon (Q-order-14)."""
        first = True
        probe = ImageDraw.Draw(Image.new("RGB", (1, 1)))
        for cid in cars:
            if cid not in CAR_DOES:
                continue
            x0, y0, x1, y1 = self.boxes[cid]
            g, n = CAR_DOES[cid]
            w = parts.chip(probe, 0, 0, g, n, self.k * .85)
            parts.chip(self.d, (x0 + x1) / 2 - w / 2, y0 - 34 * self.k, g, n, self.k * .85, line=LEMON if first else parts.PANEL_LINE)
            first = False

    def daisy_in_cab(self, eng, ex, ey):
        """Daisy at the cab window: her idle, her head and shoulders filling the window, clipped to it."""
        wx0, wy0, wx1, wy1 = TRAIN["window"]
        wb = (ex + wx0 * eng.width, ey + wy0 * eng.height, ex + wx1 * eng.width, ey + wy1 * eng.height)
        cow = crop_alpha(final("char.player.idle"))
        hb = TRAIN["head"]  # her head's box in her idle, as shares of it
        head_h = (hb[3] - hb[1]) * cow.height
        k = (wb[3] - wb[1]) * 1.05 / head_h
        cow = scaled(cow, k)
        px = wb[2] - hb[2] * cow.width + (wb[2] - wb[0]) * .02
        py = wb[1] - hb[1] * cow.height + (wb[3] - wb[1]) * .1
        layer = Image.new("RGBA", (self.W, self.H), (0, 0, 0, 0))
        layer.paste(cow, (round(px), round(py)), cow)
        clip = Image.new("L", (self.W, self.H), 0)
        ImageDraw.Draw(clip).rectangle([round(c) for c in wb], fill=255)
        layer.putalpha(ImageChops.darker(layer.getchannel("A"), clip))
        self.put(layer, 0, 0)

    def target(self, box):
        """The carriage an intent names: lemon corner brackets round it."""
        d = self.d
        x0, y0, x1, y1 = box
        L = (x1 - x0) * .18
        w = max(2, round(3 * self.k))
        for (cx, cy, sx, sy) in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)):
            d.line([(cx, cy + sy * L), (cx, cy), (cx + sx * L, cy)], fill=LEMON, width=w)

    def furniture(self, act, place, hp=52, block=6, heat=4):
        bx, by, bw, bh = self.box
        k = self.k
        parts.run_bar(self.im, 0, self.W, k, act, place, hp, 70, 86, 4, 18, [final(f) for f in FITTINGS])
        d = self.d
        # the train's plate, under the locomotive's wheels
        ex0, _, ex1, _ = self.boxes["engine"]
        parts.plate(d, (ex0 + ex1) / 2, grounds.RAIL * self.H + 30 * self.u, 210 * k, hp, 70, k, INK_TRAIN, block=block, statuses=[("heat", heat)])
        # energy, the piles, end turn
        parts.gauge(d, bx + 60 * k, by + bh - 112 * k, 44 * k, 3, 3, k)
        parts.pile(d, bx + 140 * k, by + bh - 34 * k, 13, "Draw", k)
        parts.pile(d, bx + bw - 140 * k, by + bh - 34 * k, 4, "Discard", k)
        parts.whistle_button(d, bx + bw - 60 * k, by + bh - 122 * k, k)
        # the hand
        cards = [parts.card(final(c), n, cost, p, i, r, k * .9, role) for c, n, cost, p, i, r, role in HAND]
        n = len(cards)
        for i, c in enumerate(cards):
            ang = (i - (n - 1) / 2) * -3
            lift = abs(i - (n - 1) / 2) ** 2 * 4 * k
            rc = c.rotate(ang, resample=Image.BICUBIC, expand=True)
            cx = bx + bw / 2 + (i - (n - 1) / 2) * 132 * k
            top = by + bh - 132 * k + lift
            self.im.paste(rc, (round(cx - rc.width / 2), round(top)), rc)

    def save(self, name, out=OUT, record=None):
        out.mkdir(parents=True, exist_ok=True)
        f = f"{name}.{self.W}x{self.H}.png"
        self.im.save(out / f)
        if record is not None:
            (out / "masks").mkdir(exist_ok=True)
            self.mask.point(lambda v: 255 if v > 127 else 0).save(out / "masks" / f)
            record.append(f)
        return f


def fight(W, H, act, record):
    rail = grounds.RAIL * H
    feet = grounds.FEET * H
    base = grounds.backdrop(W, H, act)
    s = Screen(W, H, base)
    near_top = grounds.line(s.im, act, W, H, seed=act)
    if act == 2:
        grounds.second_track(s.im, act, W, H, feet + 2 * s.u)
    grounds.near_details(s.im, act, W, H, near_top, seed=10 + act, keep_clear=[(0.55 * W, 0.98 * W)])
    k = s.k
    if act == 1:
        boxes = s.train(["car_coal_shovel", "car_steam_hammer", "car_empty", "car_caboose"], rail)
        s.car_chips(["car_coal_shovel", "car_steam_hammer", "car_empty", "car_caboose"])
        # aboard: a brand hand on the free flatcar's deck, his iron raised over the steam hammer car
        cb = boxes["car_empty"]
        he = boxes["engine"][3] - boxes["engine"][1]
        fb = s.figure("brand_hand", "attack", (cb[0] + cb[2]) / 2, cb[1] + (cb[3] - cb[1]) * .32, he * .8)
        parts.plate(s.d, (fb[0] + fb[2]) / 2, cb[1] + (cb[3] - cb[1]) * .36, 120 * k, 18, 22, k, INK_FOE)
        parts.intents(s.d, (fb[0] + fb[2]) / 2, fb[1] - 6 * k, [("brand", 2, 1), ("car", None, 1)], k)
        s.target(boxes["car_steam_hammer"])
        # alongside: another running beside the line, about to climb on
        f2 = s.figure("brand_hand", "idle", 0.47 * W, feet, 0.20 * H)
        parts.plate(s.d, (f2[0] + f2[2]) / 2, feet + 6 * s.u, 130 * k, 22, 22, k, INK_FOE)
        parts.intents(s.d, (f2[0] + f2[2]) / 2, f2[1] - 6 * k, [("hit", 7, 1), ("board", None, 1)], k)
        s.furniture("Act 1", "The Low Country")
        s.save("1-the-Low-Country-fight", record=record)
    elif act == 2:
        boxes = s.train(["car_coal_shovel", "car_steam_hammer", "car_salvage_crew", "car_caboose"], rail)
        s.car_chips(["car_coal_shovel", "car_steam_hammer", "car_salvage_crew", "car_caboose"])
        s.herd_on_tender()
        f = s.figure("model_one", "idle", 0.52 * W, feet, 0.20 * H)
        parts.plate(s.d, (f[0] + f[2]) / 2, feet + 14 * s.u, 150 * k, 46, 46, k, INK_FOE, statuses=[("up", 2)])
        parts.intents(s.d, (f[0] + f[2]) / 2, f[1] - 6 * k, [("hit", 6, 2), ("car", None, 1)], k)
        s.target(boxes["car_salvage_crew"])
        s.furniture("Act 2", "The Steerworks", hp=41, block=0, heat=7)
        s.save("2-the-Steerworks-fight", record=record)
    else:
        boxes = s.train(["car_coal_shovel", "car_steam_hammer", "car_dining_car", "car_caboose"], rail)
        s.car_chips(["car_coal_shovel", "car_steam_hammer", "car_dining_car", "car_caboose"])
        s.herd_on_tender()
        f1 = s.figure("hound", "attack", 0.27 * W, feet - 0.02 * H, 0.15 * H)
        parts.plate(s.d, (f1[0] + f1[2]) / 2, feet + 6 * s.u, 120 * k, 24, 30, k, INK_FOE)
        parts.intents(s.d, (f1[0] + f1[2]) / 2, f1[1] - 6 * k, [("hit", 9, 1)], k)
        f2 = s.figure("hound", "idle", 0.64 * W, feet, 0.15 * H)
        parts.plate(s.d, (f2[0] + f2[2]) / 2, feet + 6 * s.u, 120 * k, 30, 30, k, INK_FOE)
        parts.intents(s.d, (f2[0] + f2[2]) / 2, f2[1] - 6 * k, [("board", None, 1), ("car", None, 1)], k)
        s.target(boxes["car_caboose"])
        s.furniture("Act 3", "Over the Moon", hp=33, block=12, heat=11)
        s.save("3-Over-the-Moon-fight", record=record)


def run_page(W, H, record):
    box, k = design_box(W, H)
    s = Screen(W, H, chart_.chart(W, H, k, box))
    parts.run_bar(s.im, 0, W, k, "Act 1", "The Low Country", 52, 70, 86, 4, 18, [final(f) for f in FITTINGS])
    s.save("4-the-run", record=record)


def home(W, H, record):
    """The home: the cab, where every act opens; Daisy at the throttle, Clinker at the firebox, the call's line."""
    bg = final("bg.home.cab").convert("RGB")
    k_ = max(W / bg.width, H / bg.height)
    bg = bg.resize((round(bg.width * k_), round(bg.height * k_)))
    bg = bg.crop(((bg.width - W) // 2, (bg.height - H) // 2, (bg.width - W) // 2 + W, (bg.height - H) // 2 + H))
    s = Screen(W, H, bg)
    bx, by, bw, bh = s.box
    k = s.k
    feet = 0.86 * H
    s.figure("stoker", "idle", 0.30 * W, feet, 0.24 * H)
    s.figure("player", "idle", 0.60 * W, feet, 0.36 * H)
    parts.run_bar(s.im, 0, W, k, "Act 1", "The Low Country", 70, 70, 0, 0, 12, [])
    d = s.d
    # the call's line (story 7.1, Who's Driving?; LN213 as the owner gave it)
    cy = by + bh - 96 * k
    flat_panel(d, [bx + 24 * k, cy, bx + bw - 276 * k, cy + 76 * k], r=10 * k, width=2 * k)
    text(d, (bx + 44 * k, cy + 20 * k), "Clinker", font(15 * k, "body"), LILAC, anchor="lm")
    text(d, (bx + 44 * k, cy + 48 * k), "“Keep the boiler hot, pick up damned souls, and don't stop for anything.”", font(14.5 * k, "title"), INK_ON_PANEL, anchor="lm")
    for i, (label, primary) in enumerate((("Carry on", True), ("The chart", False))):
        x0 = bx + bw - 270 * k + i * 0
        y0 = cy - 10 * k + i * 50 * k
        flat_panel(d, [x0, y0, x0 + 230 * k, y0 + 42 * k], r=8 * k, fill=PANEL, line=LEMON if primary else mix(PANEL, LILAC, .5), width=(3 if primary else 2) * k)
        text(d, (x0 + 115 * k, y0 + 21 * k), label, font(19 * k, "title"), INK_ON_PANEL, anchor="mm")
    s.save("5-the-home", record=record)


def scene(W, H, pic, who, line, name):
    """A story picture as it is shown: whole on the screen, its line under it on a flat band."""
    box, k = design_box(W, H)
    bx, by, bw, bh = box
    y0 = by + bh - 100 * k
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
        for act in (1, 2, 3):
            fight(W, H, act, record)
        run_page(W, H, record)
        home(W, H, record)
        # The owner's caption over the intro's first picture (LN210, 2026-12-13), every word his.
        scene(W, H, "panel.intro_road", None, "You are a cow and you died in a slaughterhouse", "1-intro-the-road-down")
        scene(W, H, "panel.devil_rides_up", "The Devil", "“Evening, ma'am. You're livestock, you know, not rolling stock.”", "2-the-Devil-rides-up")
    record.sort(key=lambda f: (f.split(".")[0], -int(f.split(".")[1].split("x")[0])))
    (OUT / "screens.json").write_text(json.dumps({"by": "art-runs/yard-last-train/style/draft-1/compose/screens.py", "screens": record}, indent=1) + "\n")
    print("\n".join(record))


if __name__ == "__main__":
    main()
