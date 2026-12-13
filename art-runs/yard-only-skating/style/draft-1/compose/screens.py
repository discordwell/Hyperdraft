"""Style draft-1's composed screens: a fight in each act's place, the run between fights (the zine), the home (the
stash under the oldest rail), and two story pictures as they are shown.

  python3 screens.py      writes ../screens/<n>-<name>.<W>x<H>.png, ../screens/masks/<same name>, screens.json,
                          and ../scenes/<n>-<name>.<W>x<H>.png

Every picture on a screen is this draft's final (../final, from finish.py); every other part is drawn in code (kit.py,
parts.py, grounds.py, zine.py). The stage fills the screen; the furniture (run bar, plates, hand, energy, End turn)
stands in the shell's design box, 1024 by 768 to 1440 by 900 scaled to fit (packages/shell/src/layout/screens.ts).

A fight: the painted place behind, the act's ground drawn in code under the figures' feet, Scuff on her board at the
left, the party's figures at the right, each figure's plate under its feet and its intent over its head as a symbol
and a number, the hand under it all. The layout is this stage's mock: the mechanic (T3) and the client (T7) own the
turn's furniture, and every number and every card's words are stand-ins. The mask beside a screen holds each figure's
own alpha, white on black.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
import grounds  # noqa: E402
import parts  # noqa: E402
import zine  # noqa: E402
from kit import (DARK_GLOW, HAZE_DEEP, HAZE_PALE, INK, INK_MUTED, JADE, LEMON, LEMON_PALE, PANEL, PANEL_LINE,  # noqa: E402
                 alpha_box, design_box, final, flat_panel, font, mix, scaled, text)

HERE = Path(__file__).resolve().parent
DRAFT = HERE.parent
OUT, SCENES = DRAFT / "screens", DRAFT / "scenes"
SIZES = [(2560, 1440), (1024, 768)]  # the size grid's largest and smallest (harness/targets.ts SIZE_GRID)
MANIFEST = json.loads((DRAFT / "final" / "manifest.json").read_text())["characters"]

# Where each painted place's own ground begins, as a share of its height, read off each picture by eye: the code's
# ground is drawn from there down.
GROUND_TOP = {"holy_ground.stair": .80, "no_mans_land.trench": .78, "deep_end.dome": .705, "home.rail": .785}
Y_GROUND = .545   # the screen row the painted ground's top lands on
Y_FEET = .615     # the screen row the figures stand on

# Stand-in hand: the trick names are plain skating words; the rules are T3's to write.
HAND = [
    ("card.ollie", "Ollie", 1, ["Hit 6."], "common"),
    ("card.rail_grind", "Rail Grind", 1, ["Block 5.", "Gain 1 Speed."], "common"),
    ("card.trench_air", "Trench Air", 2, ["Hit 4 twice."], "uncommon"),
    ("card.seven_twenty", "720", 3, ["Hit 20.", "Lets off one debt."], "rare"),
    ("card.ollie", "Ollie", 1, ["Hit 6."], "common"),
]
RELICS = ["relic.soft_wheels", "relic.bearings", "relic.old_trucks"]
CANS = [mix(LEMON, (255, 255, 255), .2), JADE]

FIGHTS = [
    dict(n=1, name="Holy-Ground-fight", act="holy_ground", place="holy_ground.stair", title="HOLY GROUND",
         foes=[("unbending", "idle", "The Unbending", 44, 44, ("strike", 14), [("rooted", 1)]),
               ("unbending", "idle", "The Unbending", 44, 44, ("guard", 12), [("rooted", 1)])],
         hero=dict(hp=52, statuses=[("speed", 2)], owes=False)),
    dict(n=2, name="No-Mans-Land-fight", act="no_mans_land", place="no_mans_land.trench", title="NO MAN'S LAND",
         foes=[("brute", "idle", "Greedyguts", 38, 46, ("strike", 9), []),
               ("brute", "idle", "Greedyguts", 46, 46, ("grab", 6), [("wobble", 1)])],
         hero=dict(hp=41, statuses=[("speed", 1)], owes=False)),
    dict(n=3, name="Deep-End-fight", act="deep_end", place="deep_end.dome", title="THE DEEP END",
         foes=[("attendant", "idle", "Attendant", 30, 34, ("sweep", 6), []),
               ("attendant", "idle", "Attendant", 34, 34, ("guard", 8), [])],
         hero=dict(hp=33, statuses=[("owes", 1)], owes=True)),
]


class Screen:
    def __init__(self, W, H):
        self.W, self.H = W, H
        self.im = Image.new("RGB", (W, H), HAZE_DEEP)
        self.mask = Image.new("L", (W, H), 0)
        self.box, self.k = design_box(W, H)
        self.figures = []

    @property
    def d(self):
        return ImageDraw.Draw(self.im)

    def place(self, key):
        """The painted place, scaled to cover the screen above the ground line, its own ground's top on Y_GROUND."""
        bg = final(f"bg.{key}").convert("RGB")
        gt = GROUND_TOP[key]
        y_g = Y_GROUND * self.H
        s = max(self.W / bg.width, y_g / (gt * bg.height))
        bg = bg.resize((round(bg.width * s), round(bg.height * s)), Image.LANCZOS)
        x = (self.W - bg.width) // 2
        y = round(y_g - gt * bg.height)
        self.im.paste(bg, (x, y))
        return round(y_g)

    def put(self, sprite, x, y):
        self.im.paste(sprite, (round(x), round(y)), sprite)
        self.mask.paste(255, (round(x), round(y)), sprite.getchannel("A").point(lambda v: 255 if v > 127 else 0))

    def figure(self, cid, pose, cx, feet, hover=0.0):
        """A figure by its manifest: its idle as tall as its stage height, its anchor at cx, its baseline at feet (less
        `hover` px for one who never touches the ground; the shadow stays on the ground)."""
        m = MANIFEST[cid]
        sp = final(f"char.{cid}.{pose}")
        k = (m["height"] * self.H) / (m["height"] * 1882)
        sp = scaled(sp, k)
        x, y = cx - m["anchor"] * k, feet - hover - m["baseline"] * k
        b = alpha_box(sp)
        grounds.shadow(self.im, x + (b[0] + b[2]) / 2, feet, (b[2] - b[0]) * (.6 if hover else .85), self.H)
        self.put(sp, x, y)
        box = (x + b[0], y + b[1], x + b[2], y + b[3])
        self.figures.append({"figure": cid, "pose": pose, "box": [round(v) for v in box]})
        return box

    def furniture(self, act_title, hp):
        k = self.k
        relics = [final(r) for r in RELICS]
        parts.run_bar(self.im, self.d, self.box, k, act_title, hp, 60, 4, relics, CANS)

    def hand(self):
        bx, by, bw, bh = self.box
        k = self.k
        n = len(HAND)
        step = 124 * k
        top = by + bh - 196 * k
        for i, (pic, name, cost, rules, rarity) in enumerate(HAND):
            off = i - (n - 1) / 2
            parts.card(self.im, bx + bw / 2 + off * step, top + abs(off) * 9 * k, k, final(pic), name, cost, rules, rarity, angle=-off * 4)
        d = self.d
        parts.pile(d, bx + 18 * k, by + bh - 82 * k, 14, "Draw", k)
        parts.pile(d, bx + bw - 64 * k, by + bh - 82 * k, 3, "Discard", k)
        parts.wheel(d, bx + 128 * k, by + bh - 158 * k, 46 * k, "3/3", k, label="Energy")
        parts.end_turn(d, bx + bw - 98 * k, by + bh - 150 * k, k)


def fight(spec, W, H):
    sc = Screen(W, H)
    y_g = sc.place(spec["place"])
    grounds.ground(sc.im, spec["act"], y_g, W, H)
    bx, by, bw, bh = sc.box
    k = sc.k
    feet = Y_FEET * H
    # the hero
    hero = spec["hero"]
    hb = sc.figure("player", "idle", bx + .2 * bw, feet)
    if hero["owes"]:
        # what she owes: one crack of dark light along her board, at the board's height in her idle
        x0, y0, x1, y1 = hb
        by_ = y1 - (y1 - y0) * .075
        parts.crack(sc.im, [(x0 + (x1 - x0) * .3, by_ - 2 * k), (x0 + (x1 - x0) * .45, by_ + 3 * k), (x0 + (x1 - x0) * .52, by_ - 3 * k), (x0 + (x1 - x0) * .66, by_ + 2 * k)], k)
    d = sc.d
    parts.plate(d, bx + .2 * bw, feet + 8 * k, "Scuff", hero["hp"], 60, k, hero=True, statuses=hero["statuses"])
    # the foes
    xs = [.6, .82]
    for (cid, pose, name, hp, hp_max, (ik, iv), st), fx in zip(spec["foes"], xs):
        fb = sc.figure(cid, pose, bx + fx * bw, feet)
        d = sc.d
        parts.intent(d, (fb[0] + fb[2]) / 2, fb[1] - 10 * k, ik, iv, k)
        parts.plate(d, bx + fx * bw, feet + 8 * k, name, hp, hp_max, k, statuses=st)
    sc.furniture(spec["title"], hero["hp"])
    sc.hand()
    return sc


def home(W, H):
    """The home of Act 1: the stash under the oldest rail in the city. Velvet sits above it on his hovering board;
    Scuff and Wheels stand on the landing. One line of the talk at the foot of the screen."""
    sc = Screen(W, H)
    y_g = sc.place("home.rail")
    grounds.ground(sc.im, "home", y_g, W, H)
    bx, by, bw, bh = sc.box
    k = sc.k
    feet = .74 * H
    sc.figure("wheels", "idle", bx + .17 * bw, feet)
    sc.figure("player", "idle", bx + .32 * bw, feet)
    # Velvet by the stash, his board a finger's width off the ground: his shadow stays on the slate below
    sc.figure("villain", "idle", bx + .66 * bw, feet, hover=.03 * H)
    d = sc.d
    sc.furniture("HOLY GROUND", 58)
    # the talk
    x0, x1 = bx + .1 * bw, bx + .9 * bw
    y0, y1 = by + bh - 150 * k, by + bh - 34 * k
    flat_panel(d, (x0, y0, x1, y1), 10 * k, fill=PANEL, line=PANEL_LINE, width=2 * k)
    text(d, (x0 + 24 * k, y0 + 30 * k), "VELVET", font(26 * k, "title"), mix(DARK_GLOW, (255, 255, 255), .45), "lm")
    text(d, (x0 + 24 * k, y0 + 66 * k), "Nice line down the steps. The stash is under the rail.", font(27 * k, "body"), INK, "lm")
    text(d, (x0 + 24 * k, y0 + 98 * k), "Take one, everybody does.", font(27 * k, "body"), INK, "lm")
    text(d, (x1 - 22 * k, y1 - 18 * k), "Next", font(20 * k, "title"), INK_MUTED, "rm")
    return sc


def run_page(W, H):
    sc = Screen(W, H)

    def top(im, d):
        sc.im = im
        sc.furniture("HOLY GROUND", 52)

    sc.im = zine.draw(W, H, sc.box, sc.k, top)
    return sc


def scene(name, line_speaker, line, W, H, focus=.5):
    """A story picture as it is shown: the picture over the whole screen, its line in a flat band at the foot. A
    screen narrower than the picture crops its sides, keeping `focus` (0 the left edge, 1 the right) in view."""
    im = final(name).convert("RGB")
    s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x0 = round((im.width - W) * focus)
    im = im.crop((x0, (im.height - H) // 2, x0 + W, (im.height - H) // 2 + H))
    box, k = design_box(W, H)
    bx, by, bw, bh = box
    d = ImageDraw.Draw(im)
    y0 = by + bh - 118 * k
    band = Image.new("RGB", (W, round(H - y0)), PANEL)
    im.paste(band, (0, round(y0)), Image.new("L", band.size, 225))
    d.line([(0, y0), (W, y0)], fill=PANEL_LINE, width=max(1, round(2 * k)))
    if line_speaker:
        text(d, (bx + bw / 2, y0 + 34 * k), line_speaker.upper(), font(24 * k, "title"), LEMON_PALE if line_speaker == "Scuff" else HAZE_PALE, "mm")
    text(d, (bx + bw / 2, y0 + (72 if line_speaker else 56) * k), line, font(32 * k, "body"), INK, "mm")
    return im


def main():
    OUT.mkdir(exist_ok=True)
    (OUT / "masks").mkdir(exist_ok=True)
    SCENES.mkdir(exist_ok=True)
    record = []
    for W, H in SIZES:
        for spec in FIGHTS:
            sc = fight(spec, W, H)
            name = f"{spec['n']}-{spec['name']}.{W}x{H}.png"
            sc.im.save(OUT / name)
            sc.mask.save(OUT / "masks" / name)
            record.append({"screen": name, "kind": "fight", "act": spec["act"], "figures": sc.figures})
        sc = run_page(W, H)
        name = f"4-the-run.{W}x{H}.png"
        sc.im.save(OUT / name)
        sc.mask.save(OUT / "masks" / name)
        record.append({"screen": name, "kind": "run", "figures": []})
        sc = home(W, H)
        name = f"5-the-home.{W}x{H}.png"
        sc.im.save(OUT / name)
        sc.mask.save(OUT / "masks" / name)
        record.append({"screen": name, "kind": "home", "figures": sc.figures})
        scene("panel.intro_city", None, "Everybody in this city is at war. Scuff would rather be skating.", W, H).save(SCENES / f"1-intro-the-city.{W}x{H}.png")
        # Velvet, who says the line, stands at the panel's left edge
        scene("panel.deep_end", "Velvet", "I can't, kid.", W, H, focus=0).save(SCENES / f"2-the-Deep-End.{W}x{H}.png")
    (OUT / "screens.json").write_text(json.dumps({"note": "style draft-1's composed screens; boxes in screen pixels", "screens": record}, indent=1) + "\n")
    print(len(record), "screens")


if __name__ == "__main__":
    main()
