"""The kept style's composed screens: his video, watched. A fight in each act's place, the run on the floor's plan,
the home, the video's cover, and the two steps beyond the asked frame and the asked map (L138).

  python3 screens.py [name ...]   writes ../screens/<n>-<name>.<W>x<H>.png, ../screens/masks/<same name>,
                                  ../screens/screens.json, and the Act 1 close in ../scenes/

Every picture on a screen is a kept final (art-runs/yard-beast/final/gloss): the plates grounds.py draws, and the
figures, cards and trophies `pnpm art:finals --game beast gloss` finishes. A figure stands as the finals' manifest
says (its canvas, its baseline, the middle of its feet), at one scale for the whole cast, so the sizes are the ones
the stage will draw: a caged figure is never drawn smaller to pass a line. The mask beside a screen holds each
figure's own alpha, white on black; a caged figure is one picture, so its mask is the cage and what is in it.

The frame is frame.py's: the video's own bar, the Route bar, the player window, captions, the play disc. The layout
is this stage's mock: the turn's furniture is a stand-in for the mechanic (T3) and the client (T7): the hand, the
costs, the energy count and every number.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from frame import *  # noqa: E402,F403
import grounds  # noqa: E402
import plan  # noqa: E402

RUN = HERE.parents[2]
FINAL = RUN / "final" / "gloss"
OUT = HERE.parent / "screens"
SCENES = HERE.parent / "scenes"
SIZES = [(2560, 1440), (1024, 768)]  # the size grid's largest and smallest (SIZE_GRID, yard/harness/targets.ts)
PX_PER_UNIT = 1882  # the finals' sprite pixels per stage unit (finals.ts)
HERO_UNITS = 0.42  # the hero's idle height in stage units (finals.ts)

MANIFEST = json.loads((FINAL / "manifest.json").read_text())
_pics = {}


def final(name):
    """A kept final by the catalog's name, WebP or PNG."""
    if name not in _pics:
        f = next((FINAL / f"{name}.{e}" for e in ("webp", "png") if (FINAL / f"{name}.{e}").exists()), None)
        if f is None:
            raise SystemExit(f"no final named {name} in final/gloss: run pnpm art:finals --game beast gloss")
        _pics[name] = Image.open(f).convert("RGBA")
    return _pics[name]


FACE = None


def face():
    """The host's face, cut from his idle."""
    global FACE
    if FACE is None:
        FACE = head_of(final("char.player.idle"))
    return FACE


class Screen:
    def __init__(self, W, H, plate):
        self.W, self.H = W * SS, H * SS
        self.wide = W / H > 1.5
        # the interface scales with the screen's short side, so it stays readable on the smallest size of the grid
        self.u = 1.3 * (self.W / 2560 if self.wide else self.H / 1440)
        # A wide screen is the plate whole. A narrower one keeps the plate's width, so the stage scales with the
        # screen as the shell's does: the plate stands with its wall's foot a little over half way down, and its
        # ceiling and floor run on to the screen's top and bottom.
        p = final(plate).convert("RGB")
        ph = round(p.height * self.W / p.width)
        p = p.resize((self.W, ph), Image.LANCZOS)
        if self.wide:
            oy = (ph - self.H) // 2
            self.im = p.crop((0, oy, self.W, oy + self.H))
            self.foot = self.H * grounds.WALL_FOOT
            self.ptop = -oy
        else:
            self.foot = self.H * 0.52
            top = round(self.foot - ph * grounds.WALL_FOOT)
            self.im = Image.new("RGB", (self.W, self.H))
            self.im.paste(p.crop((0, 0, self.W, 1)).resize((self.W, max(top, 1))), (0, 0))
            self.im.paste(p.crop((0, ph - 1, self.W, ph)).resize((self.W, max(1, self.H - top - ph))), (0, top + ph))
            self.im.paste(p, (0, top))
            self.ptop = top
        self.ph = ph
        self.mask = Image.new("L", (self.W, self.H), 0)
        self.d = ImageDraw.Draw(self.im)
        # where figures stand: on the floor, inside the rows the art check reads as the figure band at this shape
        self.feet = self.foot + self.W * 0.056
        self.hero = self.W * 0.195  # the hero's idle height on the screen
        self.scale = self.hero / (HERO_UNITS * PX_PER_UNIT)

    def at(self, x, y):
        """A point of the plate (shares of its width and height) on this screen."""
        return self.W * x, self.ptop + self.ph * y

    def figure(self, cid, pose, x, shadow=True, feet=None):
        """Stand a figure with the middle of its feet at x (a share of the width). Returns its box on the screen."""
        m = MANIFEST["characters"][cid]
        sp = final(f"char.{cid}.{pose}")
        s = self.scale
        sp = sp.resize((round(sp.width * s), round(sp.height * s)), Image.LANCZOS)
        fy = self.feet if feet is None else feet
        px = round(self.W * x - m["anchor"] * s)
        py = round(fy - m["baseline"] * s)
        alpha = sp.getchannel("A").point(lambda v: 255 if v > 127 else 0)
        box = alpha.getbbox()
        if shadow:  # a small flat shadow straight under the figure, as tube light leaves
            sh = Image.new("L", (self.W, self.H), 0)
            bw = (box[2] - box[0]) * 0.42
            cx = px + (box[0] + box[2]) / 2
            ImageDraw.Draw(sh).ellipse((cx - bw, fy - 9 * self.u, cx + bw, fy + 13 * self.u), fill=255)
            glow(self.im, sh, mix(INK, FLOOR, .45), .32, 3 * self.u)
        self.im.paste(sp, (px, py), sp)
        self.mask.paste(255, (px, py), alpha)
        self.d = ImageDraw.Draw(self.im)
        return (px + box[0], py + box[1], px + box[2], py + box[3])

    def save(self, name, W, H, record, out=OUT):
        out.mkdir(parents=True, exist_ok=True)
        f = f"{name}.{W}x{H}.png"
        self.im.resize((W, H), Image.LANCZOS).save(out / f)
        if out == OUT:
            (OUT / "masks").mkdir(exist_ok=True)
            self.mask.resize((W, H), Image.LANCZOS).point(lambda v: 255 if v > 127 else 0).save(OUT / "masks" / f)
            record.append(f)
        print("wrote", f"{out.name}/{f}")


TROPHIES = ("relic.runner_up_cup", "relic.keys_to_nothing", "relic.night_guards_cap")
TROPHY_WORDS = ("Runner-up cup", "Keys to nothing", "Night guard's cap")
# The hand is a stand-in: the names are his lines and the formats, and A3 names the cards.
HAND = (
    ("On Camera", "card.keep_a_camera_on_it", 1, "hold", "uncommon", "eye", 2),
    ("Hundred Days", "card.hundred_days", 1, "hold", "common", "cage", 8),
    ("The Prize", "card.the_prize", 2, "show", "rare", "fright", 3),
    ("Last to Leave", "card.last_to_leave", 1, "blow", "common", "blow", 6),
    ("Shut the Door", "card.shut_the_door", 0, "hold", "uncommon", "door", 2),
)


def frame(s, act, place, hp, at, loose=0, trophies=TROPHIES):
    """The video round the picture: its own bar, the Route bar, and the player window. Drawn last, over everything."""
    player_window(s.im, TOP * s.u, s.u, s.W, s.H)
    videobar(s.im, s.W, s.u, act=act, place=place, hp=hp, mx=80, money=140, relics=[final(r) for r in trophies], face=face(), at=at, loose=loose)
    s.d = ImageDraw.Draw(s.im)


# The hand's size, as a share of the interface's unit. At 0.9 the cards' tops stood in the rows the art check reads as
# the figure band and cost a fight a quarter of a point of it; the furniture gives way, never a cage or an old thing.
HAND_SCALE = 0.88


def furniture(s):
    """The hand, the energy, the play disc and the piles: the same on every fight."""
    u, W, H = s.u, s.W, s.H
    cu = u * HAND_SCALE  # the hand sits under the rows where figures stand
    cw, gap = 170 * cu, 14 * cu
    x0 = W / 2 - (5 * cw + 4 * gap) / 2
    y = H - 216 * cu - 16 * cu
    for i, (name, p, cost, kind, rarity, g, n) in enumerate(HAND):
        card(s.im, x0 + i * (cw + gap), y, cu, name, final(p), cost, kind, rarity, g, n)
    s.d = ImageDraw.Draw(s.im)
    energy(s.im, s.d, x0 - 96 * u, y + 96 * cu, u, 3, 3)
    piles(s.d, W, H, u, 9, 0)
    play_disc(s.im, x0 + 5 * cw + 4 * gap + 96 * u, y + 76 * u, 54 * u, u, "End turn")
    s.d = ImageDraw.Draw(s.im)


def stand(s, cid, pose, x, hp, mx, intent_=None, chips=(), block=None, hero=False, plate_=True):
    """A figure with its plate under it and its intent over its head, as the shell lays them."""
    box = s.figure(cid, pose, x)
    if plate_:
        plate(s.d, s.W * x, s.feet + 22 * s.u, s.u, hp, mx, GREEN if hero else POOL, chips, block)
    if intent_ is not None:
        intent(s.d, (box[0] + box[2]) / 2, box[1] - 36 * s.u, s.u, *intent_)
    return box


def say(s, who, line):
    """What is said, as the video's captions: under the bar, over the ceiling, on no intent and no card."""
    caption(s.im, s.W / 2, (TOP + (22 if s.wide else 76)) * s.u, s.u, who, line, s.W * .9)  # under the tubes on a narrow screen
    s.d = ImageDraw.Draw(s.im)


def fight_cells(W, H, beyond=False):
    """Act 1's boss: the Counting Man, peeking over its arm at the one thing that will not hide (story 5.5; LN19).
    The asked step (LN17, LN18): his video in its window, the play disc, the dress. His camera is set down on the cage
    he has filled, pointed at him (story 12). `beyond` is one step past it (L138): he never puts the camera down."""
    s = Screen(W, H, "bg.cells.hall")
    stand(s, "player", "camidle" if beyond else "idle", .20, 62, 80, block=4, chips=(("tally", 3, True),), hero=True)
    # it stands on the wall between the doors: an ink line against an open doorway's dark is no outline
    stand(s, "boss_1", "idle", .54, 120, 140, intent_=("blow", 14), chips=(("fright", 2, False),))
    cage = stand(s, "hall_moth", "defeat", .86, 5, 22, chips=(("cage", 2, True),))
    if not beyond:
        camera(s.im, (cage[0] + cage[2]) / 2 - (cage[2] - cage[0]) * .12, cage[1] + 5 * s.u, 100 * s.u, s.u)
    furniture(s)
    say(s, "The Counting Man", "No. You're meant to hide.")
    frame(s, "Act 1", "The Deep Cells", 62, .3)
    return s


def fight_offices(W, H):
    """Act 2: the last guard, and the Thing from the Bottom hiding behind him (story 5.5). Every monitor is on him."""
    s = Screen(W, H, "bg.offices.filing")
    cx, cy = s.at(.93, .27)
    camera(s.im, cx, cy + 2 * s.u, 100 * s.u, s.u)  # set down on a filing cabinet
    s.figure("runner", "idle", .80)
    stand(s, "player", "attack", .22, 55, 80, chips=(("tally", 5, True),), hero=True)
    stand(s, "office_guard", "idle", .64, 34, 34, intent_=("net", 2))
    plate(s.d, s.W * .86, s.feet + 22 * s.u, s.u, 90, 90, POOL, (("fright", 4, False),))
    furniture(s)
    say(s, "The Thing from the Bottom", "Don't let him near me.")
    frame(s, "Act 2", "The Offices", 55, .55, loose=2)
    return s


def fight_yard(W, H):
    """Act 3: the yard, the gate, the Porter holding it, and his voice on the speakers (LN17: his own line)."""
    s = Screen(W, H, "bg.yard.gate")
    cx, cy = s.at(.407, .385)
    camera(s.im, cx, cy + 2 * s.u, 64 * s.u, s.u)  # set down on one of his cages by the fence
    stand(s, "player", "hit", .19, 41, 80, chips=(("tally", 8, True),), hero=True)
    stand(s, "fence_walker", "attack", .50, 40, 48, intent_=("blow", 9))
    stand(s, "kennel_dog", "idle", .73, 26, 30, intent_=("fright", 2))
    stand(s, "villain", "idle", .90, 120, 120, intent_=("door", 1))
    furniture(s)
    say(s, "The Beast", "Please go back to your cells, and don't forget to subscribe.")
    frame(s, "Act 3", "The Yard", 41, .84, loose=2)
    return s


def run(W, H, beyond=False):
    """The run between fights: the floor's plan off the guard post's wall, the key beside it, the boss's page pinned
    by the stair, and the Beast filming himself plotting (story 6.1; LN21, LN22, LN23; B5.27)."""
    s = Screen(W, H, "bg.cells.post")
    u = s.u
    top, bottom = TOP * u, s.H - INSET * u
    if s.wide:
        sheet = (s.W * .30, top + 30 * u, s.W * .73, bottom - 16 * u)
        key = (s.W * .05, top + 110 * u, s.W * .05 + 300 * u, top + 110 * u + 560 * u)
        page = (sheet[2] + 26 * u, top + 70 * u, sheet[2] + 26 * u + 230 * u, top + 70 * u + 300 * u)
        beast_x = .87
    else:
        sheet = (s.W * .25, top + 22 * u, s.W * .80, bottom - 10 * u)
        key = (s.W * .02, top + 90 * u, s.W * .02 + 290 * u, top + 90 * u + 540 * u)
        page = (sheet[2] + 12 * u, top + 40 * u, sheet[2] + 12 * u + 200 * u, top + 40 * u + 270 * u)
        beast_x = .905
    plan.draw_plan(s.im, sheet, u, face=face(), beyond=beyond)
    plan.key_card(s.im, key, u)
    plan.boss_page(s.im, page, u, final("char.boss_1.idle"))
    s.d = ImageDraw.Draw(s.im)
    s.scale *= .9 if s.wide else .62
    s.figure("player", "host", beast_x, feet=bottom - 6 * u)
    frame(s, "Act 1", "The Deep Cells", 62, 7 / 13 / 3, loose=2)
    return s


def home(W, H):
    """Home, his block, at the run's opening: Nan holds three things out through her bars (story 6.4). A scene with a
    choice of three and a way to leave them, not four service buttons: rest and the shop are rooms on the plan."""
    s = Screen(W, H, "bg.block.home")
    u = s.u
    # he took the camera off the wall: the bracket in his cell's corner is bare
    x0, y0 = s.at(.33, .08)
    x1, y1 = s.at(.37, .118)
    s.d.rectangle((x0, y0, x1, y1), fill=WALL)
    bx, by = s.at(.352, .112)
    s.d.rectangle((bx - 5 * u, by - 12 * u, bx + 5 * u, by), fill=STEEL, outline=INK, width=max(1, int(2 * u)))
    s.feet = s.foot + s.W * 0.1
    s.scale *= 1.2
    s.figure("player", "host", .62 if s.wide else .60)  # in front of the wall between his door and Cell One
    s.figure("trader", "idle", .85 if s.wide else .86)
    # the three things, each on a cream tag: one is taken, or none
    tw = 190 * u if s.wide else 160 * u
    gap = 30 * u
    y0 = s.H - tw * 1.18 - 34 * u
    x0 = s.W * .05  # on the left, under his wall: the figures stand clear of the choice
    for i, r in enumerate(TROPHIES):
        bx = x0 + i * (tw + gap)
        rr(s.d, (bx, y0, bx + tw, y0 + tw * 1.18), 14 * u, fill=PAPER, outline=INK, width=3 * u)
        p = final(r).copy()
        p.thumbnail((int(tw * .72), int(tw * .72)), Image.LANCZOS)
        s.im.paste(p, (int(bx + (tw - p.width) / 2), int(y0 + 14 * u + (tw * .76 - p.height) / 2)), p)
        s.d = ImageDraw.Draw(s.im)
        text(s.d, (bx + tw / 2, y0 + tw * 1.02), TROPHY_WORDS[i], (24 if s.wide else 21) * u, INK, anchor="mm")
    skip = (x0 + 3 * tw + 2 * gap + 30 * u, y0 + tw * .45, x0 + 3 * tw + 2 * gap + 30 * u + 170 * u, y0 + tw * .45 + 62 * u)
    if skip[2] > s.W * .52:  # on the narrow screen it goes under the three, not across his feet
        skip = (x0, y0 - 76 * u, x0 + 170 * u, y0 - 14 * u)
    rr(s.d, skip, 12 * u, fill=PAPER, outline=INK, width=3 * u)
    text(s.d, ((skip[0] + skip[2]) / 2, (skip[1] + skip[3]) / 2 + 2 * u), "Leave them", 26 * u, INK, anchor="mm")
    say(s, "Nan", "I've kept these for sixty years. Take one.")
    frame(s, "Act 1", "His block", 62, .03, trophies=())  # the run's opening: he holds no trophy yet
    return s


def cover(W, H):
    """The title: his video's cover (story 9). His cell's wall of tallies with nothing laid over it, the camera on
    its bracket, the Beast waving. The play disc starts a new run and says so; under the title, his own turn on like
    and subscribe, chalked (story 5.4: "If you liked that, please shut the door behind you")."""
    s = Screen(W, H, "bg.block.home")
    u = s.u
    s.feet = s.foot + s.W * 0.1
    s.scale *= 1.25
    s.figure("player", "idle", .60 if s.wide else .62)
    d = s.d
    # the cover's words sit on the floor, under his wall: every tally shows
    tx = s.W * .045
    ty = s.foot + (26 if s.wide else 60) * u
    panel = Image.new("RGBA", s.im.size, (0, 0, 0, 0))
    ImageDraw.Draw(panel).rounded_rectangle((tx - 24 * u, ty - 12 * u, tx + 700 * u, ty + 296 * u), radius=int(18 * u), fill=PAPER + (240,), outline=INK, width=int(4 * u))
    s.im.paste(Image.alpha_composite(s.im.convert("RGBA"), panel).convert("RGB"))
    d = s.d = ImageDraw.Draw(s.im)
    text(d, (tx, ty + 44 * u), "EVERYBODY BACK IN", 74 * u, INK)
    text(d, (tx + 4 * u, ty + 104 * u), "Like & shut the door", 30 * u, PINK, kind="round")
    play_disc(s.im, tx + 60 * u, ty + 196 * u, 52 * u, u, "New run")
    d = s.d = ImageDraw.Draw(s.im)
    rr(d, (tx + 160 * u, ty + 164 * u, tx + 380 * u, ty + 228 * u), 12 * u, fill=PAPER, outline=INK, width=3 * u)
    text(d, (tx + 270 * u, ty + 198 * u), "Continue", 32 * u, INK, anchor="mm")
    for i, (label, on) in enumerate((("Regular", False), ("Hard", True))):
        bx = tx + 410 * u + i * 140 * u
        rr(d, (bx, ty + 168 * u, bx + 126 * u, ty + 224 * u), 28 * u, fill=TEAL if on else PAPER, outline=INK, width=3 * u)
        text(d, (bx + 63 * u, ty + 198 * u), label, 27 * u, PAPER if on else INK, anchor="mm")
    text(d, (tx + 160 * u, ty + 262 * u), "214 watching   ·   1 like   ·   day 99", 24 * u, mix(INK, STEEL_D, .25))
    player_window(s.im, 0, u, s.W, s.H)
    s.d = ImageDraw.Draw(s.im)
    return s


def close(W, H):
    """Act 1's close, a scene: one picture in the video's window, its lines under it as the video's captions (story
    8; the exchange of LN19). The shell draws a scene's picture, lines and controls; this says how it looks here."""
    s = Screen(W, H, "bg.cells.post")
    u = s.u
    top, bottom = TOP * u, s.H
    p = final("panel.act1_close").convert("RGB")
    if s.wide:  # the picture fills the window
        k = max(s.W / p.width, (bottom - top) / p.height)
        q = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
        ox, oy = (q.width - s.W) // 2, (q.height - (bottom - top)) // 2
        s.im.paste(q.crop((ox, oy, ox + s.W, oy + round(bottom - top))), (0, round(top)))
        y = bottom - (2 * 54 + 34) * u
    else:  # a narrow screen keeps the picture whole, on the guard post's wall, with its lines under it
        k = (s.W - 2 * INSET * u) / p.width
        q = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
        py = round(top + 40 * u)
        s.im.paste(q, (round(INSET * u), py))
        s.d = ImageDraw.Draw(s.im)
        s.d.rectangle((INSET * u, py, s.W - INSET * u, py + q.height), outline=INK, width=max(1, int(3 * u)))
        y = py + q.height + 26 * u
    for who, said in (("The Thing from the Bottom", "Not him. Please, not him."), ("The Beast", "Wait! You haven't heard the prize!")):
        caption(s.im, s.W / 2, y, u, who, said, s.W * .9)
        y += 54 * u
    frame(s, "Act 1", "The Deep Cells", 62, 1 / 3, loose=2)
    return s


SCREENS = (
    ("1-the-Deep-Cells-fight", fight_cells),
    ("2-the-Offices-fight", fight_offices),
    ("3-the-Yard-fight", fight_yard),
    ("4-the-run", run),
    ("5-the-home", home),
    ("6-the-cover", cover),
    # One step beyond each direction the owner gave the look (L138), shown beside the asked step:
    ("7-one-beyond-the-fight", lambda W, H: fight_cells(W, H, beyond=True)),  # beside 1: he never puts the camera down
    ("8-one-beyond-the-run", lambda W, H: run(W, H, beyond=True)),  # beside 4: the sheet as a thing the night happened to
)
# A scene is a painted panel in the frame, not a game screen with figures standing: it goes to ../scenes/, which the
# art check does not read as a screen (its panel is read in final/gloss, as a panel).
SCENE = (("the-Act-1-close", close),)


def main():
    only = sys.argv[1:]
    record = []
    for name, make in SCREENS:
        if only and not any(o in name for o in only):
            continue
        for W, H in SIZES:
            make(W, H).save(name, W, H, record)
    for name, make in SCENE:
        if only and not any(o in name for o in only):
            continue
        for W, H in SIZES:
            make(W, H).save(name, W, H, [], SCENES)
    if not only:
        (OUT / "screens.json").write_text(json.dumps({"by": "art-runs/yard-beast/style/gloss/compose/screens.py", "screens": record}, indent=1) + "\n")


if __name__ == "__main__":
    main()
