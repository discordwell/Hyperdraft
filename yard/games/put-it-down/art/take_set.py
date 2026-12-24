#!/usr/bin/env python3
"""The pictures that stand in a frame (on a key, behind a page, of a stop), from the folders they were painted into, all that have come and are
newer than what is here: python3 games/put-it-down/art/take_set.py ../art-runs/yard-put-it-down/world

What is cut out and stands on the board goes through take_in.py instead. A key's window is 186 px wide in the hand, so a picture that was
painted from far away is taken closer: the box is x, y, width of 16 by 9 in the painted 1672 by 941. A name behind
it is the one painting the box is for: another of the same key is taken whole."""
import json
import sys
from pathlib import Path

from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
KEYS = {
    "heave": ("heave", (-250, 0, 1560)), "brace": "brace", "new-grip": "grip", "shove": ("shove", (540, 240, 780, "b4b5eff1")), "hoist": ("hoist", (370, 130, 1180)), "boo": "startle", "foot-against-it": "foot", "and-up": ("andup", (60, 0, 1612)),
    "over-to-you": ("overto", (400, 90, 960)), "shoulder-in": "shoulder", "get-on-then": ("geton", (380, 0, 1200)), "that-goes-up-too": ("upstairs", (230, 0, 1442)), "stand-back": "aside", "in-the-middle": ("middle", (500, 290, 700)),
    "play-something": "play", "quiet-now": "quiet", "on-three": ("three", (380, 0, 900)), "let-it-drop": "drop", "ease-it-down": "ease", "give-me-a-hand": "lend",
}
RARER = {
    "seesaw": "seesaw", "floor-wax": "wax", "and-again": "again", "give-it-a-shake": "shake", "counterweight": "counter", "coming-through": "through", "crate-under-it": "prop", "ive-got-it": "gotit", "as-we-were": "aswere",
    "all-youve-got": "allgot", "never-mind-my-back": "myback", "double-straps": "straps", "keep-playing": "tune", "to-and-fro": "rock", "round-again": "round", "long-way-down": "longway", "near-enough": "near",
    "just-for-a-second": "second", "already-scratched": "worn", "stuck-key": "stuck",
}
LAST = {"seasick": "seasick", "hum-along": "hum", "encore": "encore", "look-what-you-did": "guilt"}
MIDDLE = {"in-you-go": ("inyougo", (10, 60, 1180)), "best-seat-in-the-house": ("bestseat", (400, 110, 940)), "put-your-back-into-it": ("yourback", (0, 0, 1440)),
          "after-you": ("afteryou", (480, 60, 980)), "make-yourself-useful": ("useful", (120, 40, 1040)), "other-side-please": ("otherside", (30, 190, 1060))}
FIVE = {"heavier-than-he-looks": ("heavier", (330, 0, 1080)), "what-a-racket": ("racket", (180, 20, 1310)), "nobody-saw-that": ("nosaw", (520, 0, 1152)), "thatll-do": "thatlldo", "if-he-goes-i-go": "ifhegoes"}
CRATE = {"one-more-crate": ("toolbox", (330, 80, 1342))}
# A page shows the middle of its picture, wider than it was painted: with shares behind the name, only from here to there of its height, and from
# there on of its width, so that the faces stand in that middle and what is on the board (at its right) stands before nobody.
PAGES = {"places/shop": ("bg.shop", 0.04, 0.74), "places/rest": "bg.rest", "places/won": "bg.won", "places/lost": "bg.lost", "places/offer": ("bg.offer", 0.04, 0.9, 0.14)}
STOPS = {"places/narrow-door": ("stop.door", 0, 0.76), "places/blind-tuner": "stop.tuner", "places/soup": "stop.soup", "stops/wedding": "stop.wedding", "stops/dentist": ("stop.dentist", 0.02, 0.88), "stops/exam": "stop.exam", "stops/card-players": ("stop.cards", 0, 0.82), "stops/echo": "stop.echo", "stops/basket": "stop.basket"}
# What stands on the lid and came cut out already, and how high it stands there. It is kept at six times that, for where it is offered.
LID = {"lid/oil-tin": ("relic.oil", 46), "lid/sack-of-rice": ("relic.rice", 48), "lid/spare-webbing": ("relic.webbing", 58), "lid/rubber-gloves": ("relic.gloves", 24), "lid/lent-watch": ("relic.watch", 36)}


def lid(sets):
    file = HERE / "sizes.json"
    sizes = json.loads(file.read_text())
    for stem, (name, high) in LID.items():
        come = sorted(sets.glob(f"{stem}-????????.png"), key=lambda p: p.stat().st_mtime)
        out = HERE / f"{name}.webp"
        if not come or (out.exists() and "--again" not in sys.argv and out.stat().st_mtime > come[-1].stat().st_mtime):
            continue
        im = Image.open(come[-1]).convert("RGBA")
        # Without the glow round it and the crumbs at its edge.
        im.putalpha(im.getchannel("A").point(lambda a: max(0, min(255, (a - 150) * 3))).filter(ImageFilter.MedianFilter(7)))
        im = im.crop(im.getchannel("A").getbbox())
        wide = round(high * im.width / im.height)
        im.resize((wide * 6, high * 6), Image.LANCZOS).save(out, quality=88, method=6)
        sizes[name] = {"w": wide, "h": high}
        print(name, wide, high)
    file.write_text(json.dumps(dict(sorted(sizes.items())), indent=1) + "\n")


def main():
    sets = Path(sys.argv[1]) / "sets"
    lid(sets)
    jobs = [(f"{of}/{k}", f"card.{v if isinstance(v, str) else v[0]}", None if isinstance(v, str) else v[1], 640) for of, them in (("keys", KEYS), ("keys2", RARER), ("keys3", LAST), ("keys4", CRATE), ("keys8", MIDDLE), ("keys8", FIVE)) for k, v in them.items()]
    jobs += [(k, v if isinstance(v, str) else v[0], None if isinstance(v, str) else v[1:], wide) for them, wide in ((PAGES, 1920), (STOPS, 1600)) for k, v in them.items()]
    for stem, name, box, wide in jobs:
        come = sorted(sets.glob(f"{stem}-????????.png"), key=lambda p: p.stat().st_mtime)
        out = HERE / f"{name}.webp"
        if not come or (out.exists() and "--again" not in sys.argv and out.stat().st_mtime > come[-1].stat().st_mtime):
            continue
        im = Image.open(come[-1]).convert("RGB")
        if box is not None and wide > 640:
            im = im.crop((round(im.width * (box[2] if len(box) > 2 else 0)), round(im.height * box[0]), im.width, round(im.height * box[1])))
        elif box is not None and (len(box) == 3 or come[-1].stem.endswith(box[3])):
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
