#!/usr/bin/env python3
"""Words are never painted: an OCR sweep of pictures (tesseract, psm 11, as the W13 check ran it), printing every token
of 3 or more letters or digits read at confidence 60 or more, so a reader can look at each.

  ocr.py IMAGE...
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

for p in sys.argv[1:]:
    im = Image.open(p).convert("RGBA")
    bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
    bg.alpha_composite(im)
    with tempfile.TemporaryDirectory() as d:
        f = Path(d) / "x.png"
        bg.convert("RGB").save(f)
        out = subprocess.run(["tesseract", str(f), "stdout", "--psm", "11", "tsv"], capture_output=True, text=True).stdout
    found = []
    for line in out.splitlines()[1:]:
        cols = line.split("\t")
        if len(cols) < 12:
            continue
        word, conf = cols[11].strip(), float(cols[10])
        if conf >= 60 and sum(ch.isalnum() for ch in word) >= 3:
            found.append((word, round(conf)))
    print(json.dumps({"image": p, "tokens": found}))
