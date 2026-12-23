"""This draft's composed screens: his video, watched. A fight in each act's place, the run on the floor's plan, the
home, and the video's cover.

  python3 screens.py     writes ../screens/<n>-<name>.<W>x<H>.png, ../screens/masks/<same name> and screens.json

Every picture is one of ../final (finals.py): this draft's paintings, the kept style's finals carried, and the plates
drawn in code. Figures stand as the kept style's screens stand them (art-runs/yard-beast/style/gloss/compose/
screens.py): one scale for the whole cast, feet on one floor line, the hero at a fifth of the width, foes from half
way. The mask beside a screen holds each figure's alpha, white on black.

The frame is this draft's: the video's title bar, the Route bar, captions for what is said, End turn as a play triangle
(frame.py). The turn's furniture is a stand-in for the mechanic (T3) and the client (T7): the hand, the costs, the
energy count and every number.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from frame import *  # noqa: E402,F403
import frame  # noqa: E402
import grounds  # noqa: E402
import plan  # noqa: E402

FINAL = HERE.parent / "final"
OUT = HERE.parent / "screens"
SIZES = [(2560, 1440), (1024, 768)]  # the size grid's largest and smallest (SIZE_GRID, yard/harness/targets.ts)
PX_PER_UNIT = 1882
HERO_UNITS = 0.42

MANIFEST = json.loads((FINAL / "manifest.json").read_text())
_pics = {}


def pic(name):
    if name not in _pics:
        f = next((FINAL / f"{name}.{e}" for e in ("png", "webp") if (FINAL / f"{name}.{e}").exists()), None)
        if f is None:
            raise SystemExit(f"no final named {name}: run finals.py")
        _pics[name] = Image.open(f).convert("RGBA")
    return _pics[name]


class Screen:
    def __init__(self, W, H, plate):
        self.W, self.H = W * SS, H * SS
        self.wide = W / H > 1.5
        self.u = 1.3 * (self.W / 2560 if self.wide else self.H / 1440)
        p = pic(plate).convert("RGB")
        ph = round(p.height * self.W / p.width)
        p = p.resize((self.W, ph), Image.LANCZOS)
        if self.wide:
            oy = (ph - self.H) // 2
            self.im = p.crop((0, oy, self.W, oy + self.H))
            self.foot = self.H * grounds.WALL_FOOT
        else:
            self.foot = self.H * 0.52
            top = round(self.foot - ph * grounds.WALL_FOOT)
            self.im = Image.new("RGB", (self.W, self.H))
            self.im.paste(p.crop((0, 0, self.W, 1)).resize((self.W, max(top, 1))), (0, 0))
            self.im.paste(p.crop((0, ph - 1, self.W, ph)).resize((self.W, max(1, self.H - top - ph))), (0, top + ph))
            self.im.paste(p, (0, top))
        self.mask = Image.new("L", (self.W, self.H), 0)
        self.d = ImageDraw.Draw(self.im)
        self.feet = self.foot + self.W * 0.056
        self.hero = self.W * 0.195
        self.scale = self.hero / (HERO_UNITS * PX_PER_UNIT)

    def figure(self, name, x, shadow=True, lift=0.0, scale=1.0, feet=None):
        """Stand a figure picture with the middle of what it stands on at x (a share of the width)."""
        m = MANIFEST["figures"][name]
        sp = pic(name)
        s = self.scale * scale
        w, h = round(sp.width * s), round(sp.height * s)
        sp = sp.resize((w, h), Image.LANCZOS)
        fy = self.feet if feet is None else feet
        px = round(self.W * x - m["anchor"] * s)
        py = round(fy - self.H * lift - m["baseline"] * s)
        alpha = sp.getchannel("A").point(lambda v: 255 if v > 127 else 0)
        box = alpha.getbbox()
        if shadow:
            sh = Image.new("L", (self.W, self.H), 0)
            bw = (box[2] - box[0]) * 0.42
            cx = px + (box[0] + box[2]) / 2
            ImageDraw.Draw(sh).ellipse((cx - bw, fy - 9 * self.u, cx + bw, fy + 13 * self.u), fill=255)
            glow(self.im, sh, mix(INK, FLOOR, .45), .32, 3 * self.u)
        self.im.paste(sp, (px, py), sp)
        self.mask.paste(255, (px, py), alpha)
        self.d = ImageDraw.Draw(self.im)
        return (px + box[0], py + box[1], px + box[2], py + box[3])

    def save(self, name, W, H, record, out=None):
        out = out or OUT
        out.mkdir(parents=True, exist_ok=True)
        f = f"{name}.{W}x{H}.png"
        self.im.resize((W, H), Image.LANCZOS).save(out / f)
        if out == OUT:
            (OUT / "masks").mkdir(exist_ok=True)
            self.mask.resize((W, H), Image.LANCZOS).point(lambda v: 255 if v > 127 else 0).save(OUT / "masks" / f)
        record.append(f)
        print("wrote", f"{out.name}/{f}")


TROPHIES = ("relic.runner_up_cup", "relic.keys_to_nothing", "relic.night_guards_cap")
HAND = (
    ("On Camera", "card.keep_a_camera_on_it", 1, "hold", "uncommon", "eye", 2),
    ("Hundred Days", "card.hundred_days", 1, "hold", "common", "cage", 8),
    ("Shut the Door", "card.shut_the_door", 2, "show", "rare", "door", 3),
    ("Last to Leave", "card.last_to_leave", 1, "blow", "common", "blow", 6),
    ("Back to Cells", "card.back_to_your_cells", 0, "blow", "uncommon", "fright", 2),
)


BAR = 80  # the video's bar: its title line and its Route line, in interface units


def bars(s, act, place, hp, at, loose=0):
    """The video's own bar on top of the picture: its title line, then the Route bar."""
    h = title_bar(s.im, s.d, s.W, s.u, act, place, hp, 80, 140, [pic(r) for r in TROPHIES], loose=loose)
    route_bar(s.d, s.W, s.u, at, h)


def furniture(s, act, place, hp, at, loose=0):
    """The hand, the energy, End turn, and the video's bars: the same on every fight."""
    u, W, H = s.u, s.W, s.H
    bars(s, act, place, hp, at, loose)
    cu = u * 0.9
    cw, gap = 170 * cu, 14 * cu
    x0 = W / 2 - (5 * cw + 4 * gap) / 2
    y = H - 216 * cu - 14 * cu
    for i, (name, p, cost, kind, rarity, g, n) in enumerate(HAND):
        card(s.im, x0 + i * (cw + gap), y, cu, name, pic(p), cost, kind, rarity, g, n)
    s.d = ImageDraw.Draw(s.im)
    energy(s.im, s.d, x0 - 96 * u, y + 96 * cu, u, 3, 3)
    piles(s.d, W, H, u, 9, 0)
    bx = x0 + 5 * cw + 4 * gap + 34 * u
    end_turn(s.d, (bx, y + 62 * cu, bx + 214 * u, y + 62 * cu + 84 * u), u)


def stand(s, name, x, hp, mx, intent_=None, chips=(), block=None, hero=False, plate_=True, lift=0.0, scale=1.0):
    box = s.figure(name, x, lift=lift, scale=scale)
    cx = s.W * x
    if plate_:
        plate(s.d, cx, s.feet + 22 * s.u, s.u, hp, mx, GREEN if hero else POOL, chips, block)
    if intent_ is not None:
        intent(s.d, (box[0] + box[2]) / 2, box[1] - 36 * s.u, s.u, *intent_)
    return box


def say(s, who, line):
    caption(s.im, s.W / 2, (BAR + 14) * s.u, s.u, who, line, s.W * .9)
    s.d = ImageDraw.Draw(s.im)


def fight_cells(W, H):
    """Act 1's boss: the Counting Man, peeking over its arm at the one thing that will not hide (story 5.5)."""
    s = Screen(W, H, "bg.cells.hall")
    stand(s, "char.player.idle", .20, 62, 80, block=4, chips=(("tally", 3, True),), hero=True)
    stand(s, "char.boss_1.idle", .60, 120, 140, intent_=("blow", 14), chips=(("fright", 2, False),))
    stand(s, "char.hall_moth.defeat", .86, 5, 22, chips=(("cage", 2, True),))
    furniture(s, "Act 1", "The Deep Cells", 62, .3)
    say(s, "The Counting Man", "No. You're meant to hide.")
    return s


def fight_offices(W, H):
    """Act 2: the last guard, and the Thing from the Bottom hiding behind him (story 5.5)."""
    s = Screen(W, H, "bg.offices.monitors")
    s.figure("char.runner.idle", .80)
    stand(s, "char.player.attack", .22, 55, 80, chips=(("tally", 5, True),), hero=True)
    stand(s, "char.office_guard.idle", .64, 34, 34, intent_=("net", 2))
    plate(s.d, s.W * .86, s.feet + 22 * s.u, s.u, 90, 90, POOL, (("fright", 4, False),))
    say(s, "The Thing from the Bottom", "Don't let him near me.")
    furniture(s, "Act 2", "The Offices", 55, .55, loose=2)
    return s


def fight_yard(W, H):
    """Act 3: the yard, the gate, the Porter holding it, and his voice on the speakers (LN17)."""
    s = Screen(W, H, "bg.yard.gate")
    stand(s, "char.player.hit", .19, 41, 80, chips=(("tally", 8, True),), hero=True)
    stand(s, "char.fence_walker.attack", .50, 40, 48, intent_=("blow", 9))
    stand(s, "char.kennel_dog.idle", .73, 26, 30, intent_=("fright", 2))
    stand(s, "char.villain.idle", .90, 120, 120, intent_=("door", 1))
    furniture(s, "Act 3", "The Yard", 41, .84, loose=2)
    say(s, "The Beast", "Please go back to your cells, and don't forget to subscribe.")
    return s


def run(W, H):
    """The run between fights: the floor's plan off the guard post's wall, with the key beside it (story 6.1)."""
    s = Screen(W, H, "bg.cells.post")
    u = s.u
    top, bottom = BAR * u, s.H
    if s.wide:
        sheet = (s.W * .30, top + 26 * u, s.W * .73, bottom - 22 * u)
        key = (s.W * .05, top + 160 * u, s.W * .05 + 300 * u, top + 160 * u + 430 * u)
        page = (sheet[2] + 26 * u, top + 70 * u, sheet[2] + 26 * u + 230 * u, top + 70 * u + 300 * u)
        beast_x = .87
    else:
        sheet = (s.W * .25, top + 18 * u, s.W * .80, bottom - 14 * u)
        key = (s.W * .015, top + 120 * u, s.W * .015 + 300 * u, top + 120 * u + 430 * u)
        page = (sheet[2] + 14 * u, top + 40 * u, sheet[2] + 14 * u + 210 * u, top + 40 * u + 280 * u)
        beast_x = .905
    plan.draw_plan(s.im, sheet, u, labels=s.wide)
    plan.key_card(s.im, key, u)
    plan.boss_page(s.im, page, u, pic("char.boss_1.idle"))
    # a chalk line from the page to the stair it is pinned beside
    s.d = ImageDraw.Draw(s.im)
    s.feet = bottom - 14 * u
    s.figure("char.player.host", beast_x, scale=.9 if s.wide else .62)
    bars(s, "Act 1", "The Deep Cells", 62, 7 / 13 / 3, loose=2)
    return s


def home(W, H):
    """Home, his block, at the run's opening: Nan holds three things out through her bars (story 6.4)."""
    s = Screen(W, H, "bg.block.home")
    u = s.u
    s.feet = s.foot + s.W * 0.1
    s.scale *= 1.2
    s.figure("char.player.host", .62 if s.wide else .60)  # in front of the wall between his door and Cell One
    s.figure("char.trader.idle", .85 if s.wide else .86)
    s.d = ImageDraw.Draw(s.im)
    # the three things, each on a cream tag on the tray she holds out: one is taken, or none
    tw = 190 * u if s.wide else 160 * u
    gap = 30 * u
    y0 = s.H - tw * 1.18 - 30 * u
    x0 = s.W * .05  # on the left, under his wall: the figures stand clear of the choice
    words = ("Runner-up cup", "Keys to nothing", "Night guard's cap")
    for i, r in enumerate(TROPHIES):
        bx = x0 + i * (tw + gap)
        rr(s.d, (bx, y0, bx + tw, y0 + tw * 1.18), 14 * u, fill=PAPER, outline=INK, width=3 * u)
        p = pic(r).copy()
        p.thumbnail((int(tw * .72), int(tw * .72)), Image.LANCZOS)
        s.im.paste(p, (int(bx + (tw - p.width) / 2), int(y0 + 14 * u + (tw * .76 - p.height) / 2)), p)
        s.d = ImageDraw.Draw(s.im)
        text(s.d, (bx + tw / 2, y0 + tw * 1.02), words[i], (24 if s.wide else 21) * u, INK, anchor="mm")
    skip = (x0 + 3 * tw + 2 * gap + 30 * u, y0 + tw * .45, x0 + 3 * tw + 2 * gap + 30 * u + 170 * u, y0 + tw * .45 + 62 * u)
    if skip[2] < s.W - 10 * u:
        rr(s.d, skip, 12 * u, fill=PAPER, outline=INK, width=3 * u)
        text(s.d, ((skip[0] + skip[2]) / 2, (skip[1] + skip[3]) / 2 + 2 * u), "Leave them", 26 * u, INK, anchor="mm")
    bars(s, "Act 1", "His block", 62, .03)
    say(s, "Nan", "I've kept these for sixty years. Take one.")
    return s


def cover(W, H):
    """The title: his video's cover (story section 9). His cell wall and the camera on its bracket; the play triangle
    starts a new run and says so."""
    s = Screen(W, H, "bg.block.home")
    u, d = s.u, s.d
    s.feet = s.foot + s.W * 0.1
    s.scale *= 1.25
    s.figure("char.player.idle", .66 if s.wide else .70)
    d = s.d = ImageDraw.Draw(s.im)
    tx, ty = s.W * .06, s.H - 530 * u  # on the floor, under his tally wall and the camera on its bracket
    plate_ = Image.new("RGBA", s.im.size, (0, 0, 0, 0))
    pd = ImageDraw.Draw(plate_)
    pd.rounded_rectangle((tx - 30 * u, ty - 30 * u, tx + 760 * u, ty + 470 * u), radius=int(18 * u), fill=PAPER + (238,), outline=INK, width=int(4 * u))
    s.im.paste(Image.alpha_composite(s.im.convert("RGBA"), plate_).convert("RGB"))
    d = s.d = ImageDraw.Draw(s.im)
    text(d, (tx, ty + 40 * u), "EVERYBODY", 92 * u, INK)
    text(d, (tx, ty + 128 * u), "BACK IN", 92 * u, INK)
    chalk_tally(d, tx + 470 * u, ty + 92 * u, 70 * u, 5, 9 * u, seed=4)
    end_box = (tx, ty + 200 * u, tx + 340 * u, ty + 290 * u)
    rr(d, end_box, 10 * u, fill=DOOR, outline=INK, width=4 * u)
    play_triangle(d, end_box[0] + 52 * u, (end_box[1] + end_box[3]) / 2, 54 * u, PINK)
    text(d, (end_box[0] + 96 * u, (end_box[1] + end_box[3]) / 2 + 3 * u), "New run", 40 * u, PAPER)
    rr(d, (tx + 370 * u, ty + 200 * u, tx + 700 * u, ty + 290 * u), 10 * u, fill=PAPER, outline=INK, width=4 * u)
    text(d, (tx + 535 * u, ty + 248 * u), "Continue", 38 * u, INK, anchor="mm")
    for i, (label, on) in enumerate((("Regular", False), ("Hard", True))):
        bx = tx + i * 170 * u
        rr(d, (bx, ty + 320 * u, bx + 150 * u, ty + 380 * u), 30 * u, fill=TEAL if on else PAPER, outline=INK, width=3 * u)
        text(d, (bx + 75 * u, ty + 352 * u), label, 30 * u, PAPER if on else INK, anchor="mm")
    text(d, (tx + 380 * u, ty + 352 * u), "Seed  4417", 28 * u, mix(INK, STEEL_D, .3))
    text(d, (tx, ty + 425 * u), "214 watching   ·   1 like   ·   day 99", 24 * u, STEEL_D)
    return s


def close(W, H):
    """Act 1's close, a cutscene: one picture inside the video, its lines under it as the video's captions (story 8;
    the exchange of LN19). The Route bar has reached the end of its first part."""
    s = Screen(W, H, "bg.cells.post")
    u = s.u
    top, bottom = BAR * u, s.H
    p = pic("panel.act1_close").convert("RGB")
    k = max(s.W / p.width, (bottom - top) / p.height)
    q = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
    ox, oy = (q.width - s.W) // 2, (q.height - (bottom - top)) // 2
    s.im.paste(q.crop((ox, oy, ox + s.W, oy + round(bottom - top))), (0, round(top)))
    s.d = ImageDraw.Draw(s.im)
    lines = (("The Thing from the Bottom", "Not him. Please, not him."), ("The Beast", "Wait! You haven't heard the prize!"))
    y = bottom - (len(lines) * 54 + 22) * u
    for who, said in lines:
        caption(s.im, s.W / 2, y, u, who, said, s.W * .9)
        y += 54 * u
    s.d = ImageDraw.Draw(s.im)
    bars(s, "Act 1", "Ninety-Nine to Go", 62, 1 / 3, loose=2)
    return s


SCREENS = (
    ("1-the-Deep-Cells-fight", fight_cells),
    ("2-the-Offices-fight", fight_offices),
    ("3-the-Yard-fight", fight_yard),
    ("4-the-run", run),
    ("5-the-home", home),
    ("6-the-cover", cover),
)
# A cutscene is a painted panel inside the frame, not a game screen with figures standing: it goes to ../scenes/,
# which the art check does not read as a screen (its panel is read in ../final, as a panel).
SCENES = (("7-Act-1-close", close),)


def main():
    only = sys.argv[1:]
    record = []
    for name, make in SCREENS:
        if only and not any(o in name for o in only):
            continue
        for W, H in SIZES:
            make(W, H).save(name, W, H, record)
    for name, make in SCENES:
        if only and not any(o in name for o in only):
            continue
        for W, H in SIZES:
            make(W, H).save(name, W, H, [], HERE.parent / "scenes")
    if not only:
        (OUT / "screens.json").write_text(json.dumps({"by": "art-runs/yard-beast/style/draft-2/compose/screens.py", "screens": record}, indent=1) + "\n")


if __name__ == "__main__":
    main()
