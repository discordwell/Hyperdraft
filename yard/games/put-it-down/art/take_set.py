#!/usr/bin/env python3
"""The pictures that stand in a frame (on a key, behind a page, of a stop), from the folders they were painted into, all that have come and are
newer than what is here: python3 games/put-it-down/art/take_set.py ../art-runs/yard-put-it-down/world

What is cut out and stands on the board goes through take_in.py instead. A key's window is 186 px wide in the hand, so a picture that was
painted from far away is taken closer: the box is x, y, width of 16 by 9 in the painted 1672 by 941. A name behind
it is the one painting the box is for: another of the same key is taken whole."""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
KEYS = {
    "heave": ("heave", (-250, 0, 1560)), "brace": "brace", "new-grip": "grip", "shove": ("shove", (540, 240, 780, "b4b5eff1")), "hoist": ("hoist", (370, 130, 1180)), "boo": "startle", "foot-against-it": "foot", "and-up": ("andup", (60, 0, 1612)),
    "over-to-you": ("overto", (400, 90, 960)), "shoulder-in": "shoulder", "get-on-then": ("geton", (380, 0, 1200)), "toolbox": "toolbox", "that-goes-up-too": ("upstairs", (230, 0, 1442)), "stand-back": "aside", "in-the-middle": ("middle", (500, 290, 700)),
    "play-something": "play", "quiet-now": "quiet", "on-three": ("three", (380, 0, 900)), "let-it-drop": "drop", "ease-it-down": "ease", "give-me-a-hand": "lend",
}
RARER = {
    "seesaw": "seesaw", "floor-wax": "wax", "and-again": "again", "give-it-a-shake": "shake", "counterweight": "counter", "coming-through": "through", "crate-under-it": "prop", "ive-got-it": "gotit", "as-we-were": "aswere",
    "all-youve-got": "allgot", "never-mind-my-back": "myback", "double-straps": "straps", "keep-playing": "tune", "to-and-fro": "rock", "round-again": "round", "long-way-down": "longway", "near-enough": "near",
    "just-for-a-second": "second", "already-scratched": "worn", "stuck-key": "stuck",
}
PAGES = {"places/shop": "bg.shop", "places/rest": "bg.rest", "places/won": "bg.won", "places/lost": "bg.lost"}
STOPS = {"places/narrow-door": "stop.door", "places/blind-tuner": "stop.tuner", "places/soup": "stop.soup", "stops/wedding": "stop.wedding", "stops/dentist": "stop.dentist", "stops/exam": "stop.exam", "stops/card-players": "stop.cards", "stops/echo": "stop.echo", "stops/basket": "stop.basket"}
# Painted as designs of the first page, and each of them is the picture of a page that has none of its own yet: the box is x, y, w, h. `dark`: a line round
# her hair, which is grey in them and black in the game. `blue`: the red overalls in this box are hers.
MEANWHILE = {
    "bg.lost": ("7-b25e7b4b", (0, 106, 1672, 580), {"dark": [(1445, 308), (1462, 300), (1481, 310), (1490, 328), (1488, 350), (1505, 363), (1501, 381), (1484, 388), (1471, 378), (1466, 363), (1458, 350), (1456, 337), (1447, 328)]}), "bg.rest": ("10-40b3e772", (0, 128, 1672, 440), {"dark": [(402, 376), (409, 350), (427, 334), (442, 312), (469, 296), (504, 292), (536, 296), (558, 312), (569, 341), (559, 359), (549, 376), (548, 398), (529, 417), (496, 432), (474, 419), (448, 421), (415, 405)]}),
    "bg.won": ("11-1ed6d763", (0, 138, 1672, 580), {"dark": [(367, 303), (383, 293), (404, 292), (414, 306), (397, 317), (387, 330), (378, 343), (371, 353), (357, 363), (338, 365), (329, 347), (337, 329), (351, 327), (357, 315)]}), "stop.door": ("9-fc935ce4", (0, 0, 1672, 941), {"blue": (330, 84, 620, 520)}),
}


def mend(im, dark=None, blue=None):
    px = im.load()
    if dark is not None:
        # What is inside this line and is no skin, with a soft edge.
        line = Image.new("L", im.size, 0)
        ImageDraw.Draw(line).polygon(dark, fill=255)
        at = line.filter(ImageFilter.GaussianBlur(2)).load()
        for y in range(min(y for _, y in dark) - 6, max(y for _, y in dark) + 6):
            for x in range(min(x for x, _ in dark) - 6, max(x for x, _ in dark) + 6):
                r, g, b = px[x, y]
                a = at[x, y] / 255 * max(0, min(1, (76 - (r - b)) / 24))
                k = (r + g + b) / 3 / 255
                px[x, y] = tuple(round(v * (1 - a) + a * (lo + 62 * k * k)) for v, lo in zip((r, g, b), (18, 16, 22)))
    if blue is not None:
        for y in range(blue[1], blue[3]):
            for x in range(blue[0], blue[2]):
                r, g, b = px[x, y]
                if r > g * 1.75 and r > b * 1.5 or r < 125 and r > g * 1.3 and r > b * 1.2:
                    px[x, y] = (int(g * 1.15 + 12), int(g * 1.3 + 16), int(r * 0.86))
    return im


def main():
    sets = Path(sys.argv[1]) / "sets"
    for name, (stem, (x, y, w, h), how) in MEANWHILE.items():
        own = next(k for k, v in {**PAGES, **STOPS}.items() if v == name)
        if not any(sets.glob(f"{own}-????????.png")):
            im = mend(Image.open(sets.parent / "designs" / f"{stem}.png").convert("RGB"), **how).crop((x, y, x + w, y + h))
            im.resize((1920, round(h * 1920 / w)) if name.startswith("bg.") else (1280, round(h * 1280 / w)), Image.LANCZOS).save(HERE / f"{name}.webp", quality=86, method=6)
            print(name, "of a design, for now")
    jobs = [(f"{of}/{k}", f"card.{v if isinstance(v, str) else v[0]}", None if isinstance(v, str) else v[1], 640) for of, them in (("keys", KEYS), ("keys2", RARER)) for k, v in them.items()]
    jobs += [(k, v, None, 1920) for k, v in PAGES.items()] + [(k, v, None, 1280) for k, v in STOPS.items()]
    for stem, name, box, wide in jobs:
        come = sorted(sets.glob(f"{stem}-????????.png"), key=lambda p: p.stat().st_mtime)
        out = HERE / f"{name}.webp"
        if not come or (out.exists() and "--again" not in sys.argv and out.stat().st_mtime > come[-1].stat().st_mtime):
            continue
        im = Image.open(come[-1]).convert("RGB")
        if box is not None and (len(box) == 3 or come[-1].stem.endswith(box[3])):
            x, y, w = box[:3]
            if x < 0:
                # More of what is at its left edge, turned round: the black keys of a cost lie over it.
                more = Image.new("RGB", (im.width - x, im.height))
                more.paste(im.crop((0, 0, -x, im.height)).transpose(Image.FLIP_LEFT_RIGHT), (0, 0))
                more.paste(im, (-x, 0))
                im, x = more, 0
            im = im.crop((x, y, x + w, min(im.height, y + round(w * 9 / 16))))
        im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS).save(out, quality=86, method=6)
        print(name)


if __name__ == "__main__":
    main()
