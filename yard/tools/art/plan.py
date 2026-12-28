#!/usr/bin/env python3
"""A picture's plan: the whole of it in four or five flat colours, given to the picture tool as the first reference.

Sixteen rooms of one game were ordered with the same camera, the same light and the same reference, and came back as one room sixteen
times ("all of these look kinda samey", the owner, 2026-12-28). Drawn first like this, no two of the next set were alike. How it is used:

1. A sentence for each picture, before anything is drawn: what this place is for, what happened in it, its one colour, where one stands.
   What happened differs too: of those sixteen seven said "it was kept here, it broke out, here is the hole", and a cold reader named that first.
2. A function of ten lines for each (below), with nothing on it but where things are and how large. What the page lays over the picture
   (whoever stands there, signs, a phone's narrower cut) is kept free here, and not in words.
3. All plans side by side (`beside`), small. Two that look alike at that size are drawn anew: another height of the eye, another depth,
   another side for what matters, another colour. It costs nothing yet.
4. The order: the plan is `refs[0]`, and the words say "take from it where each thing is and how large, and nothing of how it is drawn".
   No order shares its sentences with another. Lamps, shadows and what is worn stand in the words, never on the plan.
5. One is painted, tried where it is seen, and laid beside all that are there (`beside` again), before the next is ordered.

    from plan import Plan, beside
    p = Plan(2075, 758, (150, 158, 150))                  # the size of the picture, and the colour most of it has
    p.poly((126, 122, 112), (0, 545), (2075, 545), (2075, 758), (0, 758))      # the floor
    p.box((96, 84, 70), 860, 210, 1010, 545); p.line((236, 110, 30), 9, (880, 260), (990, 400))   # a door, crossed out
    p.save("plans/doors.png"); beside(["raw/tank.png", "plans/doors.png"], "beside.png")
"""
from pathlib import Path

from PIL import Image, ImageDraw

TWICE = 2  # drawn at twice its size, so that no edge is a staircase


class Plan:
    def __init__(self, w, h, ground):
        self.size = (w, h)
        self.image = Image.new("RGB", (w * TWICE, h * TWICE), ground)
        self.pen = ImageDraw.Draw(self.image)

    @staticmethod
    def _at(points):
        return [(x * TWICE, y * TWICE) for x, y in points]

    def poly(self, colour, *points):
        self.pen.polygon(self._at(points), fill=colour)

    def box(self, colour, left, top, right, bottom):
        self.pen.rectangle(self._at([(left, top), (right, bottom)]), fill=colour)

    def oval(self, colour, left, top, right, bottom, edge=None, wide=0):
        self.pen.ellipse(self._at([(left, top), (right, bottom)]), fill=colour, outline=edge, width=wide * TWICE)

    def line(self, colour, wide, *points):
        self.pen.line(self._at(points), fill=colour, width=wide * TWICE, joint="curve")

    def save(self, path):
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        self.image.resize(self.size, Image.LANCZOS).save(path)


def beside(files, out, across=4, wide=520):
    """Plans and painted pictures small and side by side, each under its file's name, as whoever plays meets them one after another."""
    small = []
    for f in files:
        with Image.open(f) as im:
            small.append((Path(f).stem, im.convert("RGB").resize((wide, round(im.height * wide / im.width)), Image.LANCZOS)))
    high = max(im.height for _, im in small) + 16
    sheet = Image.new("RGB", (across * (wide + 6), -(-len(small) // across) * high), (24, 24, 24))
    pen = ImageDraw.Draw(sheet)
    for i, (name, im) in enumerate(small):
        x, y = i % across * (wide + 6), i // across * high
        sheet.paste(im, (x, y + 14))
        pen.text((x + 4, y + 1), name, fill=(240, 220, 120))
    sheet.save(out)
