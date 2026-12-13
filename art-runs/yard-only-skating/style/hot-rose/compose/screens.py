"""The kept style's composed screens: a fight in each act's place, the run on the zine's page, the home at the stash,
one step beyond each direction the owner gave the look, and the first draft's painted candidate beside them, each at
the size grid's largest and smallest sizes (2560 x 1440 and 1024 x 768); and the two story pictures as scenes.

  python3 screens.py [name ...]     writes ../screens/<n>-<name>.<W>x<H>.png, ../screens/masks/<same name>,
                                    ../screens/screens.json, and ../scenes/<n>-<name>.<W>x<H>.png

Every picture is a final of the kept style (../../../final/hot-rose, `pnpm art:finals --game only-skating`), stood by
the finals' own manifest: a figure's canvas, baseline, anchor and height. The furniture is frame.py's, the zine's page
zine.py's. It generates nothing.

How a fight stands (the packet, section 4): the place's plate fills the screen; Scuff at the left facing right, the
party at the right facing left, every figure's feet on the stage's one line (`stage.feet` of the manifest). The art
check reads rows 430 to 880 of a 1920 x 1080 cover crop of a screen as the band where figures stand, so the hand,
Energy and End turn sit under that band at every size, and only the plates and their chips stand in it under the feet.

The mask beside a kept screen holds each figure's alpha, white on black (the run page's is empty: it stands none).
The steps beyond and the candidate beside have no mask: no line is recorded from them. The furniture is a stand-in for the mechanic (T3) and the client (T7):
the cards' words, the costs and every number are invented.
"""
import json
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import frame as F  # noqa: E402
import zine  # noqa: E402

STYLE = HERE.parent
RUN = STYLE.parent.parent
FINAL = RUN / "final" / "hot-rose"
RAW = RUN / "raw" / "hot-rose"
DRAFT_1 = RUN / "style" / "draft-1" / "screens"
OUT = STYLE / "screens"
SCENES = STYLE / "scenes"
SIZES = [(2560, 1440), (1024, 768)]  # the size grid's largest and smallest (SIZE_GRID, yard/harness/targets.ts)
MANIFEST = json.loads((FINAL / "manifest.json").read_text())
FEET = MANIFEST["stage"]["feet"]
PX = MANIFEST["stage"]["spritePxPerUnit"]
BAND = (430, 880)  # the art check's figure band, rows of a 1920 x 1080 cover crop (tools/art/check/measure.py)
_pics = {}


def pic(name, folder=FINAL):
    key = (name, folder)
    if key not in _pics:
        f = next((folder / f"{name}.{e}" for e in ("webp", "png") if (folder / f"{name}.{e}").exists()), None)
        if f is None:
            raise SystemExit(f"{name}: no picture in {folder}")
        with Image.open(f) as im:
            _pics[key] = im.convert("RGBA")
    return _pics[key]


def cover(im, W, H):
    k = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * k + 0.5), round(im.height * k + 0.5)), Image.LANCZOS)
    x, y = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((x, y, x + W, y + H))


def band_bottom(W, H):
    """The screen row where the art check's figure band ends, at this screen's size."""
    s = max(1920 / W, 1080 / H)
    return (BAND[1] + (H * s - 1080) / 2) / s


def unit(W, H):
    return min(W / 1500, H / 1080)


def stand(im, mask, who, pose, x, W, H, feet=FEET):
    """One figure of the finals on the stage's line: its anchor at x, its baseline on the feet's row. Returns its box."""
    c = MANIFEST["characters"][who]
    src = pic(f"char.{who}.{pose}")
    k = H / PX
    fig = src.resize((max(1, round(src.width * k)), max(1, round(src.height * k))), Image.LANCZOS)
    at = (round(x * W - c["anchor"] * k), round(feet * H - c["baseline"] * k))
    im.alpha_composite(fig, at) if im.mode == "RGBA" else im.paste(fig, at, fig)
    if mask is not None:
        a = fig.getchannel("A").point(lambda v: 255 if v > 127 else 0)
        mask.paste(255, at, a)
    box = fig.getchannel("A").getbbox()
    return (at[0] + box[0], at[1] + box[1], at[0] + box[2], at[1] + box[3])


HAND = [
    ("Ollie", "card.ollie", 1, "common", "Hit for 6."),
    ("Grind", "card.grind", 1, "common", "Block 7. Keep your line."),
    ("Kickflip", "card.kickflip", 1, "uncommon", "Spin 180. Hit for 4."),
    ("Carve", "card.carve", 2, "uncommon", "Spin 180. Block 9."),
    ("Seven-twenty", "card.seven_twenty", 3, "rare", "Spin 720. Let off a debt."),
]


def furniture(im, W, H, u, energy, draw_n, spent_n):
    """The hand, Energy, End turn and the piles, all under the figure band."""
    d = ImageDraw.Draw(im)
    top = band_bottom(W, H) + 12 * u
    ch = H - top - 8 * u
    uc = ch / 286
    cw, gap = 200 * uc, 12 * uc
    row = 5 * cw + 4 * gap
    x0 = (W - row) / 2
    for i, (name, art, cost, rarity, line) in enumerate(HAND):
        F.card(im, round(x0 + i * (cw + gap)), round(top), uc, name, pic(art), cost, rarity, line, seed=i + 1)
    if W / H > 1.5:  # wide: Energy and End turn beside the row, the piles in the corners
        r = min(58 * u, ch * 0.32)
        F.energy(im, x0 - 40 * u - r, top + r + 14 * u, r, u, energy, 3)
        eh = min(74 * u, ch * 0.4)
        F.end_turn(im, (x0 + row + 30 * u, top + ch / 2 - eh / 2, x0 + row + 30 * u + 3.4 * eh, top + ch / 2 + eh / 2), u)
        F.pile(d, 16 * u, H - 118 * u, u, draw_n, "Draw")
        F.pile(d, W - 82 * u, H - 118 * u, u, spent_n, "Spent")
    else:  # narrow: Energy over the draw pile at the left, End turn over the spent pile at the right
        r = min(46 * u, ch * 0.2)
        lc, rc = x0 / 2, W - x0 / 2
        F.energy(im, lc, top + r + 8 * u, r, u * 0.8, energy, 3)
        F.pile(d, lc - 20 * u, top + 2 * r + 62 * u, u * 0.7, draw_n, "Draw")
        eh = min(52 * u, ch * 0.24)
        ew = min(x0 - 16 * u, 3.3 * eh)
        F.end_turn(im, (rc - ew / 2, top + 14 * u, rc + ew / 2, top + 14 * u + eh), u * 0.8)
        F.pile(d, rc - 20 * u, top + 2 * r + 62 * u, u * 0.7, spent_n, "Spent")


def fight(W, H, spec):
    u = unit(W, H)
    im = cover(pic(spec["place"], spec.get("folder", FINAL)), W, H).convert("RGB")
    mask = Image.new("L", (W, H), 0)
    wide = W / H > 1.5
    d = ImageDraw.Draw(im)
    boxes = []
    for who, pose, x16, x43, *_ in spec["figures"]:
        boxes.append(stand(im, mask, who, pose, x16 if wide else x43, W, H))
    for (who, pose, x16, x43, plate, intent), box in zip(spec["figures"], boxes):
        cx = (x16 if wide else x43) * W
        hp, mx, chips, block = plate
        F.plate(d, cx, FEET * H + 12 * u, u, hp, mx, F.ROSE if who == "player" else F.INK, chips=chips, block=block, w=210 * u)
        if intent is not None:
            F.intent(d, (box[0] + box[2]) / 2, max(110 * u, box[1] - 46 * u), u, *intent)
    F.run_bar(im, W, u, f"Act {spec['act']}", spec["name"], *spec["bar"])
    who, line = spec["say"]
    F.say(im, 0.27 * W if wide else 0.3 * W, 84 * u, u, who, line, 0.42 * W)
    furniture(im, W, H, u, *spec["hand"])
    return im, mask


def home(W, H):
    """Act 1's home, the stash under the oldest rail (story 6.4): Velvet on the rail, Wheels and her cart, Scuff; and
    the run's opening choice laid out under them: two things left by earlier skaters, and the wrapped one."""
    u = unit(W, H)
    wide = W / H > 1.5
    im = cover(pic("bg.city.rail"), W, H).convert("RGB")
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(im)
    stand(im, mask, "player", "idle", 0.16 if wide else 0.15, W, H)
    stand(im, mask, "mentor", "idle", 0.36 if wide else 0.4, W, H)
    stand(im, mask, "villain", "sit", 0.73 if wide else 0.76, W, H)
    F.run_bar(im, W, u, "Act 1", "Holy Ground", 52, 70, 4, 1, (), 0, 14)
    F.say(im, 0.52 * W, 84 * u, u, "Velvet", "Nice line down the steps. The stash is under the rail. Take one, everybody does.", 0.5 * W)
    top = band_bottom(W, H) + 12 * u
    ch = H - top - 10 * u
    side = min(ch, 190 * u)
    things = [("relic.marble_wheels", "Marble wheels", False), ("relic.bell_truck", "Bell truck", False), (None, "The wrapped one", True)]
    x0 = W / 2 - (3 * side + 2 * 24 * u) / 2
    for i, (art, name, gods) in enumerate(things):
        x = x0 + i * (side + 24 * u)
        F.ink_rect(d, (x, top, x + side, top + ch), F.PAPER, u, w=3, seed=20 + i)
        cx, cy = x + side / 2, top + ch * 0.42
        if art is not None:
            p = pic(art)
            k = min(side * 0.8 / p.width, ch * 0.6 / p.height)
            p = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS)
            im.paste(p, (round(cx - p.width / 2), round(cy - p.height / 2)), p)
        else:  # the gods' gift: a parcel wrapped in a page, a crack of dark light across it
            r = side * 0.26
            d.polygon([(cx - r, cy - r * 0.7), (cx + r, cy - r * 0.8), (cx + r * 1.05, cy + r * 0.7), (cx - r * 0.95, cy + r * 0.8)], fill=F.PAPER_2, outline=F.INK)
            F.crack(d, cx - r * 0.8, cy - r * 0.5, cx + r * 0.8, cy + r * 0.5, u, seed=5)
            F.text(d, (cx, cy - r * 1.15), "DON'T", 26 * u, F.INK, "cut", anchor="mm")
        F.text(d, (cx, top + ch - 22 * u), name, F.fit(name, 18 * u, side - 16 * u, "type-bold"), F.INK, "type-bold", anchor="mm")
        F.tape(im, cx, top + 2 * u, 70 * u, 20 * u, -6 + 6 * i, u)
    eh = min(70 * u, ch * 0.4)
    F.end_turn(im, (W - 330 * u, top + ch / 2 - eh / 2, W - 60 * u, top + ch / 2 + eh / 2), u, word="To the zine")
    return im, mask


def framed(W, H, picture, who, line, furniture_too=None):
    """A picture shown whole, with a line on a taped strip: a story picture as a scene."""
    u = unit(W, H)
    im = cover(picture, W, H).convert("RGB")
    F.say(im, W / 2, H - 150 * u, u, who, line, 0.7 * W)
    return im


SP = F.ROSE
FIGHTS = {
    "1-holy-ground-fight": {
        "place": "bg.city.stair", "act": 1, "name": "Holy Ground", "bar": (52, 70, 4, 1, (), 0, 14), "hand": (3, 9, 2),
        "say": ("One of the Unbending", "Nothing in this city moves without orders. Stand still."),
        "figures": [
            ("player", "idle", 0.17, 0.15, (52, 70, (("speed", 2, True),), None), None),
            ("unbending", "attack", 0.6, 0.57, (38, 44, (), None), ("bell", 14)),
            ("unbending", "idle", 0.84, 0.85, (44, 44, (), 6), ("block", 6)),
        ],
    },
    "2-no-mans-land-fight": {
        "place": "bg.front.trench", "act": 2, "name": "No Man's Land", "bar": (41, 70, 17, 2, (), 1, 16), "hand": (2, 8, 4),
        "say": ("A brute", "Smells like dinner."),
        "figures": [
            ("player", "attack", 0.17, 0.15, (41, 70, (("spin", 1, True), ("debt", 1, False)), None), None),
            ("brute", "attack", 0.62, 0.66, (31, 40, (), None), ("bite", 9)),
        ],
    },
    "3-the-deep-end-fight": {
        "place": "bg.dome.plinth", "act": 3, "name": "The Deep End", "bar": (29, 70, 40, 1, (), 2, 19), "hand": (3, 7, 6),
        "say": ("An Attendant", "Please step off the exhibit."),
        "figures": [
            ("player", "hit", 0.17, 0.15, (29, 70, (("debt", 2, False),), None), None),
            ("attendant", "attack", 0.6, 0.58, (22, 30, (), None), ("push", 8)),
            ("attendant", "idle", 0.84, 0.85, (30, 30, (), 5), ("hit", 5)),
        ],
    },
}
# One step beyond the eighties (L138; LN271, LN272): the same landing inked as densely as the story pictures.
BEYOND_EIGHTIES = {
    "place": "bg.city.stair_dense", "folder": RAW / "beyond", "act": 1, "name": "Holy Ground", "bar": (52, 70, 4, 1, (), 0, 14), "hand": (3, 9, 2),
    "say": ("Sergeant Tolley", "There she goes! After the bag, lads!"),
    "figures": [
        ("player", "idle", 0.17, 0.15, (52, 70, (("speed", 2, True),), None), None),
        ("trooper", "attack", 0.6, 0.6, (14, 18, (), None), ("grab", 3)),
        ("trooper", "idle", 0.86, 0.87, (18, 18, (), None), ("hit", 6)),
    ],
}


def film(W, H):
    """One step beyond the fan film's finish (L138; LN267): the kept designs in a film frame's finish, with the kept
    furniture over it."""
    u = unit(W, H)
    im = cover(pic("panel.film_stair", RAW / "beyond"), W, H).convert("RGB")
    F.run_bar(im, W, u, "Act 1", "Holy Ground", 52, 70, 4, 1, (), 0, 14)
    furniture(im, W, H, u, 3, 9, 2)
    return im


def save(im, name, W, H, mask=None, folder=OUT):
    folder.mkdir(parents=True, exist_ok=True)
    f = f"{name}.{W}x{H}.png"
    im.save(folder / f, optimize=True)
    if mask is not None:
        (folder / "masks").mkdir(exist_ok=True)
        mask.save(folder / "masks" / f, optimize=True)
    return f


def main(argv):
    only = set(argv)
    want = lambda n: not only or n in only  # noqa: E731
    made = []
    for W, H in SIZES:
        for name, spec in FIGHTS.items():
            if want(name):
                im, mask = fight(W, H, spec)
                made.append(save(im, name, W, H, mask))
        if want("4-the-run"):
            # the run page stands no figure: its mask is empty, so the outline part reads it and finds none
            made.append(save(zine.page(W, H, unit(W, H)), "4-the-run", W, H, Image.new("L", (W, H), 0)))
        if want("5-the-home"):
            im, mask = home(W, H)
            made.append(save(im, "5-the-home", W, H, mask))
        if want("6-one-beyond-the-eighties"):
            im, _ = fight(W, H, BEYOND_EIGHTIES)
            made.append(save(im, "6-one-beyond-the-eighties", W, H))
        if want("7-one-beyond-the-film-finish"):
            made.append(save(film(W, H), "7-one-beyond-the-film-finish", W, H))
        if want("8-beside-the-film-finish"):
            # The first draft's painted candidate, Arc Haze, as drafted: its Act 1 fight, shown beside (LN271).
            f = f"8-beside-the-film-finish.{W}x{H}.png"
            shutil.copyfile(DRAFT_1 / f"1-Holy-Ground-fight.{W}x{H}.png", OUT / f)
            made.append(f)
        if want("scenes"):
            save(framed(W, H, pic("panel.intro_city"), "", "Everybody in this city is at war. Scuff would rather be skating."), "1-intro-the-city", W, H, folder=SCENES)
            save(framed(W, H, pic("panel.act1_lift"), "Lord Alabaster", "Young lady, you are standing on my collection. Off, please."), "2-the-lift", W, H, folder=SCENES)
    if not only:
        kept = sorted(f.name for f in OUT.glob("*.png"))
        (OUT / "screens.json").write_text(json.dumps({"by": "art-runs/yard-only-skating/style/hot-rose/compose/screens.py", "kept": [f for f in kept if f[0] in "12345"], "beyond": [f for f in kept if f[0] in "67"], "beside": [f for f in kept if f[0] == "8"]}, indent=1) + "\n")
    print("\n".join(made))


if __name__ == "__main__":
    main(sys.argv[1:])
