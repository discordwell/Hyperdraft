#!/usr/bin/env python3
"""What stands where a picture is ordered and has not come: cut from pictures that are here, under the name and the size the painted one will have.

  python3 games/put-it-down/art/stand_in.py            all that are ordered (../../../../art-runs/yard-put-it-down/world/stage7.json) and not here
  python3 games/put-it-down/art/stand_in.py man.below  and only this one, also when it is here

The painted one takes its place with take_in.py, and nothing else changes: the size stays as sizes.json has it.
The people are the caretaker and the girl of the lid in another colour; nobody is drawn here."""
import json
import random
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
YELLOW = (0.147, 0.55)  # The sharp pale yellow of his gown and his notes: hue and how much of it.
BLUE = (0.62, 0.5)


def dyed(name, to, where):
    """A figure whose cloth has another colour: `where` says by hue, saturation and value which points are cloth."""
    im = Image.open(HERE / f"{name}.webp").convert("RGBA")
    a = np.asarray(im.getchannel("A"))
    h, s, v = (np.asarray(c).astype(float) / 255 for c in im.convert("RGB").convert("HSV").split())
    cloth = np.asarray(Image.fromarray((where(h, s, v) * 255).astype("uint8")).filter(ImageFilter.MedianFilter(5))) > 127
    light = np.clip(v * to[2] + to[3], 0, 1)
    new = Image.merge("HSV", [Image.fromarray((np.where(cloth, c, o) * 255).astype("uint8")) for c, o in ((to[0], h), (to[1], s), (light, v))]).convert("RGB")
    new.putalpha(Image.fromarray(a))
    return new


def man():
    # All that is grey under his cap; his shoes are lighter than that.
    gown = lambda h, s, v: (s < 0.42) & (v > 0.1) & (v < 0.74) & (np.arange(h.shape[0])[:, None] > 0.13 * h.shape[0])
    for pose, of, tall in (("hangs", "foe.keeper.hangs", 206), ("goes", "foe.keeper.stands", 164), ("leans", "foe.keeper.stands.waits", 150)):
        yield f"man.below.{pose}", dyed(of, (*YELLOW, 1.0, 0.46), gown), tall


def girl():
    frock = lambda h, s, v: (h > 0.09) & (h < 0.15) & (s > 0.6)
    for pose, of, tall in (("plays", "foe.girl.sits", 120), ("looks", "foe.girl.slides", 118), ("cheers", "foe.girl.stands", 150)):
        yield f"girl.forty.{pose}", dyed(of, (*BLUE, 0.62, 0.0), frock), tall


def note():
    """His drawing on his paper: a piano with a cloth, a vase and a television on it, and an arrow down."""
    k, rnd = 4, random.Random(5)
    im = Image.new("RGBA", (150 * k, 190 * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.polygon([(x * k, y * k) for x, y in ((5, 8), (145, 5), (147, 176), (138, 186), (9, 184), (3, 178))], fill="#f4e36a")
    d.polygon([(x * k, y * k) for x, y in ((147, 176), (138, 186), (134, 172))], fill="#cdb842")
    d.polygon([(x * k, y * k) for x, y in ((3, 178), (9, 184), (14, 173))], fill="#dcc84e")
    ink = "#22458f"

    def pen(*at, w=3.4, close=False):
        at = [*at, at[0]] if close else list(at)
        out = []
        for (x0, y0), (x1, y1) in zip(at, at[1:]):
            n = max(2, int(max(abs(x1 - x0), abs(y1 - y0)) / 7))
            out += [((x0 + (x1 - x0) * i / n + rnd.uniform(-0.5, 0.5)) * k, (y0 + (y1 - y0) * i / n + rnd.uniform(-0.5, 0.5)) * k) for i in range(n + 1)]
        d.line(out, fill=ink, width=round(w * k), joint="curve")

    pen((22, 82), (128, 82), (128, 104), (22, 104), close=True)
    for x in range(30, 126, 9):
        pen((x, 94), (x, 103), w=2.6)
    pen((23, 93), (127, 93), w=2.4)
    for x in (30, 120):
        pen((x, 105), (x, 124), w=5)
    lace = [(16 + 118 * i / 12, 88 if i % 2 else 80) for i in range(13)]
    pen((16, 78), (134, 78), w=2.6), pen(*lace, w=2.6)
    pen((78, 40), (118, 40), (118, 73), (78, 73), close=True), pen((84, 46), (106, 46), (106, 67), (84, 67), close=True, w=2.4)
    pen((97, 40), (86, 25), w=2.6), pen((99, 40), (112, 24), w=2.6)
    pen((40, 76), (34, 62), (40, 53), (52, 53), (58, 62), (52, 76), w=2.8)
    for x, y in ((36, 36), (46, 30), (57, 37)):
        pen((46, 53), (x, y), w=2.4), d.ellipse([(x - 6) * k, (y - 6) * k, (x + 6) * k, (y + 6) * k], outline=ink, width=round(2.6 * k))
    pen((75, 128), (75, 158), w=9), d.polygon([(x * k, y * k) for x, y in ((56, 152), (94, 152), (75, 176))], fill=ink)
    d.ellipse([70 * k, 6 * k, 81 * k, 17 * k], fill="#c9972f"), d.ellipse([72 * k, 7 * k, 77 * k, 12 * k], fill="#f0d58a")
    yield "note.house", im.resize((450, 570), Image.LANCZOS), 114


def lift():
    """Open: its frame, a narrow edge of either door, and the cabin of the fight's lift between them. client/begins.tsx takes the cabin out of it (`CABIN`)."""
    im = Image.new("RGB", (800, 920), "#8f8a8c")
    im.paste(Image.open(HERE / "lift.cabin.webp").convert("RGB").resize((640, 800)), (80, 90))
    d = ImageDraw.Draw(im)
    for x in (80, 700):
        d.rectangle((x, 90, x + 20, 890), fill="#6d686b")
    yield "lift.open", im.convert("RGBA"), 230


def room():
    """The piano of the lost run with its cloth, its vase and its television, by day, and above whoever eats at it."""
    im = Image.open(HERE / "bg.lost.webp").convert("RGB")
    k = im.width / 640
    im = im.crop((round(238 * k), 0, round(466 * k), round(76 * k))).resize((1920, 638), Image.LANCZOS)
    yield "bg.room", Image.fromarray((255 * (np.asarray(im) / 255.0) ** 0.72 * [1.0, 0.97, 0.88]).clip(0, 255).astype("uint8")), None


def find():
    """An empty landing, the other way round than one fights on it."""
    im = Image.open(HERE / "bg.fight.high.webp").convert("RGB")
    yield "bg.find", im.crop((330, 470, 1920, 1000)).resize((1920, 640), Image.LANCZOS).transpose(Image.FLIP_LEFT_RIGHT), None


ALL = {"man.below": man, "girl.forty": girl, "note.house": note, "lift.open": lift, "bg.room": room, "bg.find": find}
if __name__ == "__main__":
    kept = HERE / "sizes.json"
    sizes = json.loads(kept.read_text())
    for name in sys.argv[1:] or [n for n in ALL if not list(HERE.glob(f"{n}*.webp"))]:
        for out, im, tall in ALL[name]():
            im.save(HERE / f"{out}.webp", quality=86, method=6)
            if tall is not None:
                sizes[out] = {**sizes.get(out, {}), "w": round(im.width * tall / im.height), "h": tall}
            print(out, im.size, tall)
    kept.write_text(json.dumps(dict(sorted(sizes.items())), indent=1) + "\n")
