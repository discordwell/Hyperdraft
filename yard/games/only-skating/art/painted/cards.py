#!/usr/bin/env python3
"""Lays painted cards: RAW/card.KEY.png, as orders.py or a wish of its own had it painted, three wide to two high with its upper and lower sixth
empty, is cut to twice as wide as high and goes to final/vigil/card.KEY.webp, where the client takes every card's picture from.

  python3 cards.py RAW     then client/middles.ts says how far across what it is about lies, where that is not where it was
"""
import sys
from pathlib import Path
from PIL import Image
from lay import ROOT

VIGIL = ROOT / "art-runs/yard-only-skating/final/vigil"


def main(raw):
    for f in sorted(raw.glob("card.*.png")):
        im = Image.open(f).convert("RGB"); high = im.width // 2; top = max(0, (im.height - high) // 2)
        im.crop((0, top, im.width, top + high)).resize((640, 320), Image.LANCZOS).save(VIGIL / f"{f.stem}.webp", quality=84, method=6); print(f.stem)


if __name__ == "__main__": main(Path(sys.argv[1]).resolve())
