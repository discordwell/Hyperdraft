"""Style draft-1's composed screens: a fight in each act's place, the run between fights (the floor's plan), the home,
and one cutscene, each inside the video frame (frame.py).

  python3 screens.py            writes ../screens/<n>-<name>.<W>x<H>.png, ../screens/masks/<same name> and screens.json

Every picture on a screen is a final: this draft's (../final, from finish.py and grounds.py) or the kept style's
(art-runs/yard-beast/final/gloss: the Porter, Nan, the hall moth, the office guard, the kennel dog and three trophies,
carried as they are). A figure stands as its manifest says, at one scale for the whole cast. The mask beside a screen
holds each figure's own alpha, white on black.

The layout is this stage's mock: the mechanic (T3) and the client (T7) own the turn's furniture, and every number and
card name is a stand-in. The words on the frame and the plan are story 6.1's and section 9's.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kit import *  # noqa: E402,F403
import frame  # noqa: E402
import grounds  # noqa: E402
import plan as plan_  # noqa: E402

HERE = Path(__file__).resolve().parent
DRAFT = HERE.parent
FINALS = {"draft-1": DRAFT / "final", "gloss": DRAFT.parents[1] / "final" / "gloss"}
OUT = DRAFT / "screens"
SCENES = DRAFT / "scenes"  # a painted story picture in the frame: measured as a panel, not against the fights' lines
SIZES = [(2560, 1440), (1024, 768)]  # the grid's largest and smallest
PX_PER_UNIT = 1882
HERO_UNITS = 0.42

MANIFESTS = {k: json.loads((v / "manifest.json").read_text()) for k, v in FINALS.items()}
_pics = {}


def final(name, src=None):
    """A final by the catalog's name, from this draft or, failing that, the kept style."""
    key = (name, src)
    if key not in _pics:
        for s in ([src] if src else ["draft-1", "gloss"]):
            f = next((FINALS[s] / f"{name}.{e}" for e in ("png", "webp") if (FINALS[s] / f"{name}.{e}").exists()), None)
            if f is not None:
                _pics[key] = Image.open(f).convert("RGBA")
                break
        else:
            raise SystemExit(f"no final named {name}: run finish.py and grounds.py")
    return _pics[key]


def char_entry(cid):
    for s in ("draft-1", "gloss"):
        m = MANIFESTS[s]["characters"].get(cid)
        if m:
            return s, m
    raise SystemExit(f"no figure {cid}")


class Screen:
    def __init__(self, W, H, plate):
        self.W, self.H = W * SS, H * SS
        self.wide = W / H > 1.5
        self.u = 1.3 * (self.W / 2560 if self.wide else self.H / 1440)
        p = final(plate, "draft-1").convert("RGB")
        ph = round(p.height * self.W / p.width)
        p = p.resize((self.W, ph), Image.LANCZOS)
        if self.wide:
            oy = (ph - self.H) // 2
            self.im = p.crop((0, oy, self.W, oy + self.H))
            self.foot = self.H * grounds.WALL_FOOT
        else:
            self.foot = self.H * 0.55
            top = round(self.foot - ph * grounds.WALL_FOOT)
            self.im = Image.new("RGB", (self.W, self.H))
            self.im.paste(p.crop((0, 0, self.W, 1)).resize((self.W, max(top, 1))), (0, 0))
            self.im.paste(p.crop((0, ph - 1, self.W, ph)).resize((self.W, self.H - top - ph)), (0, top + ph))
            self.im.paste(p, (0, top))
        self.mask = Image.new("L", (self.W, self.H), 0)
        self.d = ImageDraw.Draw(self.im)
        self.feet = self.foot + self.W * 0.056
        self.hero = self.W * 0.195
        self.scale = self.hero / (HERO_UNITS * PX_PER_UNIT)
        self.top = frame.TOP * self.u

    def figure(self, cid, pose, x, shadow=True, lift=0.0, scale=1.0, feet=None):
        src, m = char_entry(cid)
        sp = final(f"char.{cid}.{pose}", src)
        s = self.scale * scale
        w, h = round(sp.width * s), round(sp.height * s)
        sp = sp.resize((w, h), Image.LANCZOS)
        fy = self.feet if feet is None else feet
        px = round(self.W * x - m["anchor"] * s)
        py = round(fy - self.H * lift - m["baseline"] * s)
        box = sp.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox()
        if shadow:
            sh = Image.new("L", (self.W, self.H), 0)
            bw = (box[2] - box[0]) * 0.42
            cx = px + (box[0] + box[2]) / 2
            ImageDraw.Draw(sh).ellipse((cx - bw, fy - 9 * self.u, cx + bw, fy + 13 * self.u), fill=255)
            glow(self.im, sh, mix(INK, FLOOR, .45), .32, 3 * self.u)
        self.im.paste(sp, (px, py), sp)
        self.mask.paste(255, (px, py), sp.getchannel("A").point(lambda v: 255 if v > 127 else 0))
        self.d = ImageDraw.Draw(self.im)
        return (px + box[0], py + box[1], px + box[2], py + box[3])

    def bar(self, act, place, hp, loose, route):
        frame.player_frame(self.im, self.top, self.u, self.W, self.H)
        frame.videobar(self.im, self.W, self.u, act=act, place=place, hp=hp, mx=80, money=140,
                       relics=[final(r) for r in TROPHIES], loose=loose, route=route, face=FACE())
        self.d = ImageDraw.Draw(self.im)

    def save(self, name, W, H, record, out=OUT):
        out.mkdir(parents=True, exist_ok=True)
        (out / "masks").mkdir(exist_ok=True)
        f = f"{name}.{W}x{H}.png"
        self.im.resize((W, H), Image.LANCZOS).save(out / f)
        self.mask.resize((W, H), Image.LANCZOS).point(lambda v: 255 if v > 127 else 0).save(out / "masks" / f)
        record.append(f)
        print("wrote", f"{out.name}/{f}")


def FACE():
    return frame.head_of(final("char.player.idle"))


CAGED = 0.8
TROPHIES = ("relic.shut_eye_spectacles", "relic.grease_pencil", "relic.runner_up_cup")
HAND = (
    ("Found You", "card.found_you", 1, "blow", "common", "blow", 6),
    ("The Prize", "card.the_prize", 2, "show", "rare", "fright", 3),
    ("Shut the Door", "card.shut_the_door", 1, "hold", "uncommon", "door", 1),
    ("Back to Your Cells", "card.back_to_your_cells", 2, "hold", "uncommon", "cage", 8),
    ("Chalk Mark", None, 0, "hold", "common", "tally", 1),
)


def furniture(s):
    """The hand, the energy, the play disc and the piles: the same on every fight, inside the picture."""
    u, W, H = s.u, s.W, s.H
    cu = u * 0.9
    cw, gap = 170 * cu, 14 * cu
    x0 = W / 2 - (5 * cw + 4 * gap) / 2
    y = H - 216 * cu - 18 * cu
    for i, (name, pic, cost, kind, rarity, g, n) in enumerate(HAND):
        card(s.im, x0 + i * (cw + gap), y, cu, name, None if pic is None else final(pic), cost, kind, rarity, g, n)
    frame.energy(s.im, x0 - 92 * u, y + 100 * cu, 52 * u, u, 3, 3)
    frame.play_disc(s.im, x0 + 5 * cw + 4 * gap + 104 * u, y + 76 * cu, 56 * u, u, "End turn", "and subscribe!", aside_right=s.wide)
    d = s.d = ImageDraw.Draw(s.im)
    glyph(d, "card", 50 * u, H - 54 * u, 34 * u, INK)
    text(d, (78 * u, H - 52 * u), "9", 30 * u, INK)
    glyph(d, "card", W - 90 * u, H - 54 * u, 34 * u, INK)
    text(d, (W - 62 * u, H - 52 * u), "0", 30 * u, INK)


def stand(s, cid, pose, x, hp, mx, intent_=None, chips=(), block=None, hero=False, lift=0.0):
    box = s.figure(cid, pose, x, lift=lift)
    cx = s.W * x
    plate(s.d, cx, s.feet + 22 * s.u, s.u, hp, mx, GREEN if hero else POOL, chips, block)
    if intent_ is not None:
        intent(s.d, (box[0] + box[2]) / 2, max(box[1] - 36 * s.u, s.top + 40 * s.u), s.u, *intent_)
    return box


def fight_cells(W, H):
    s = Screen(W, H, "bg.cells.hall")
    stand(s, "player", "idle", .20, 62, 80, block=4, chips=(("tally", 3, True),), hero=True)
    stand(s, "thousand_eyes", "idle", .54, 38, 44, intent_=("eye", 9), chips=(("fright", 2, False),))
    # a caged figure huddles: its cage stands at 0.8 of the figure's size, which keeps this fight under the busy line
    s.figure("hall_moth", "defeat", .82, scale=CAGED)
    plate(s.d, s.W * .82, s.feet + 22 * s.u, s.u, 5, 22, POOL, (("cage", 2, True),), None)
    furniture(s)
    s.bar("Act 1", "The Deep Cells", 62, 0, (0, 3))
    return s


def fight_offices(W, H):
    s = Screen(W, H, "bg.offices.filing")
    stand(s, "player", "attack", .22, 62, 80, chips=(("tally", 5, True),), hero=True)
    stand(s, "every_warning", "hit", .5, 30, 52, intent_=("blow", 7), chips=(("fright", 3, False),))
    stand(s, "office_guard", "idle", .80, 34, 34, intent_=("net", 2))
    furniture(s)
    s.bar("Act 2", "The Offices", 62, 1, (1, 5))
    return s


def fight_yard(W, H):
    s = Screen(W, H, "bg.yard.gate")
    stand(s, "player", "hit", .17, 41, 80, chips=(("tally", 8, True),), hero=True)
    stand(s, "tall_thing", "attack", .45, 60, 70, intent_=("blow", 12))
    stand(s, "kennel_dog", "idle", .68, 26, 30, intent_=("fright", 2))
    stand(s, "villain", "idle", .88, 120, 120, intent_=("door", 1))
    furniture(s)
    s.bar("Act 3", "The Yard", 41, 2, (2, 12))
    return s


def run(W, H):
    """The run between fights: Act 1's plan, off the wall of its guard post, with his chalk on it."""
    s = Screen(W, H, "bg.cells.hall")
    u = s.u
    d = s.d = ImageDraw.Draw(s.im)
    # the guard post's wall: a cream band, green paint, a pool-tile dado, its slate-blue door, and the Site's caution
    # stripe along its foot
    d.rectangle((0, 0, s.W, s.H), fill=WALL)
    d.rectangle((0, 0, s.W, s.H * .16), fill=CREAM)
    grounds.tiles(d, (0, s.H * .45, s.W, s.H), s.W * .03, TILE, mix(TILE, PAPER, .22))
    door = (s.W * (.96 if s.wide else .99), s.H * .2, s.W * (1.03 if s.wide else 1.06), s.H * .93)
    d.rectangle((door[0] - 10 * u, door[1] - 10 * u, door[2] + 10 * u, door[3]), fill=mix(DOOR, INK, .45))
    d.rectangle(door, fill=DOOR, outline=INK, width=int(3 * u))
    sy = s.H * .93
    d.rectangle((0, sy, s.W, s.H), fill=LEMON)
    k = 0
    while k * 60 * u < s.W + 60 * u:
        x = k * 60 * u
        d.polygon([(x, sy), (x + 26 * u, sy), (x + 26 * u - (s.H - sy), s.H), (x - (s.H - sy), s.H)], fill=DOOR_D)
        k += 1
    top = s.top
    if s.wide:
        sheet = (s.W * .2, top + 34 * u, s.W * .7, s.H - 36 * u)
        keyb = (s.W * .8, top + 34 * u, s.W * .945, s.H * .385)  # high on the wall: the band where figures stand stays calm
        page = (s.W * .665, top + 66 * u, s.W * .78, s.H * .385)  # pinned over the sheet's edge, beside the stair, on no room
        bx, scale = .1, .85
    else:
        sheet = (s.W * .19, top + 30 * u, s.W * .74, s.H - 30 * u)
        keyb = (s.W * .765, s.H * .5, s.W * .975, s.H - 46 * u)
        page = (s.W * .7, top + 40 * u, s.W * .93, s.H * .45)
        bx, scale = .095, .78
    plan_.draw_plan(s.im, sheet, u, FACE())
    plan_.key_card(s.im, keyb, u)
    plan_.boss_page(s.im, page, u, final("card.found_you", "draft-1").crop((380, 60, 1380, 760)), "The Counting Man", "Do not hide from it.")
    # the host beside his plan, talking to his camera
    s.figure("player", "idle", bx, scale=scale, feet=s.H - 70 * u)
    s.bar("Act 1", "The Deep Cells", 62, 2, (0, 7))
    return s


def home(W, H):
    """Home after the first fight: his block, Nan's three things through the bars of Cell One (story 6.4)."""
    s = Screen(W, H, "bg.block.home")
    u = s.u
    s.feet = s.foot + s.W * 0.1
    s.scale *= 1.2
    s.figure("player", "idle", .30 if s.wide else .26)
    s.figure("keeper", "idle", .62 if s.wide else .63)
    s.figure("trader", "idle", .77 if s.wide else .8)
    s.bar("Act 1", "Your block", 62, 0, (0, 1))
    d = s.d
    frame.caption(s.im, 40 * u, s.top + 30 * u, u, "Nan", "I've kept these for sixty years. Take one.", s.W * .6)
    # the three things, each on a paper tag; the player takes one
    n, tw = 3, 150 * u
    gap = 40 * u
    x0 = s.W * (.64 if s.wide else .55) - (n * tw + (n - 1) * gap) / 2
    y = s.H - 210 * u
    for i, r in enumerate(TROPHIES):
        bx = x0 + i * (tw + gap)
        rr(d, (bx, y, bx + tw, y + 150 * u), 18 * u, fill=PAPER, outline=INK, width=3 * u)
        pic = final(r).copy()
        pic.thumbnail((int(tw * .8), int(tw * .8)), Image.LANCZOS)
        s.im.paste(pic, (int(bx + (tw - pic.width) / 2), int(y + 75 * u - pic.height / 2)), pic)
        d = s.d = ImageDraw.Draw(s.im)
    return s


def cutscene(W, H):
    """Act 1's close, *Ninety-Nine to Go*: the picture in the frame, his and the runner's lines as captions (5.5)."""
    s = Screen(W, H, "bg.cells.hall")
    u = s.u
    p = final("panel.act1_close", "draft-1").convert("RGB")
    win = (0, s.top, s.W, s.H)
    tw, th = win[2] - win[0], win[3] - win[1]
    k = max(tw / p.width, th / p.height)
    p = p.resize((int(p.width * k) + 1, int(p.height * k) + 1), Image.LANCZOS)
    ox = (p.width - tw) // 2
    s.im.paste(p.crop((ox, 0, ox + int(tw), int(th))), (0, int(s.top)))
    s.d = ImageDraw.Draw(s.im)
    y = s.H - 250 * u
    y = frame.caption(s.im, 60 * u, y, u, "The Thing from the Bottom", "Not him. Please, not him.", s.W * .7) + 10 * u
    frame.caption(s.im, 60 * u, y, u, "The Beast", "Wait! You haven't heard the prize!", s.W * .7)
    frame.play_disc(s.im, s.W - 140 * u, s.H - 160 * u, 56 * u, u, "Next")
    s.bar("Act 1", "Ninety-Nine to Go", 62, 2, (0, 12))
    return s


SCREENS = (
    ("1-the-Deep-Cells-fight", fight_cells), ("2-the-Offices-fight", fight_offices), ("3-the-Yard-fight", fight_yard),
    ("4-the-run", run), ("5-the-home", home),
)
SCENE_SHOTS = (("1-the-Act-1-close", cutscene),)


def main(only=None):
    record, scenes = [], []
    for (name, make), out, rec in [*((x, OUT, record) for x in SCREENS), *((x, SCENES, scenes) for x in SCENE_SHOTS)]:
        if only and not any(o in name for o in only):
            continue
        for W, H in SIZES:
            make(W, H).save(name, W, H, rec, out)
    if not only:
        (OUT / "screens.json").write_text(json.dumps({"by": "art-runs/yard-beast/style/draft-1/compose/screens.py", "screens": record}, indent=1) + "\n")


if __name__ == "__main__":
    main(sys.argv[1:])
