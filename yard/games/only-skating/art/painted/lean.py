#!/usr/bin/env python3
"""Small copies of the painted places, people and moving things for a slow line (client/skin/painted.ts): a fight opens with them,
and the whole ones take their places once they are here. Half as wide and half as high; her own sheet, the largest by far, less.
python3 lean.py   after lay.py, golden.py, pages.py
"""
from PIL import Image
from lay import OUT

SMALLER = {"scuff.webp": 0.4}


def main():
    (OUT / "lean").mkdir(exist_ok=True); was = now = 0
    for f in sorted(OUT.glob("*.webp")):
        im = Image.open(f); im = im.convert("RGBA" if "A" in im.getbands() else "RGB"); k = SMALLER.get(f.name, 0.5); to = OUT / "lean" / f.name
        im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).save(to, quality=58, method=6, alpha_quality=60); was += f.stat().st_size; now += to.stat().st_size
    print(f"{was / 1e6:.1f} MB -> {now / 1e6:.1f} MB")


if __name__ == "__main__": main()
