#!/usr/bin/env python3
"""Scuff on the golden board, laid as she is on the other.

  python3 golden.py RAW     (after lay.py, which has written where each pose lies)

RAW/NAME.gold.png is the finished sheet NAME.png made anew with every board golden, each figure where it stood. Each pose of it is put where the
painted one lies on its picture, so that the client needs only the other file (client/skin/cutouts/files.ts `golden`): cutouts/gold/NAME.webp.
"""
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
import lay
from cut import bleed, cuts
from marks import aligned

HERE = Path(__file__).resolve().parent
ON_GOLD = ("scuff", "board")


def table():
    """Where each pose of each figure lies on its picture (sheets.ts)."""
    row = re.compile(r'  "([\w.-]+)": \{ wide: (\d+), high: (\d+), unit: [\d.]+, cuts: \{(.*)\} \},'); one = re.compile(r'"(\w+)": \[([^\]]*)\]')
    return {m[1]: ((int(m[2]), int(m[3])), {q: [float(v) for v in c.split(",")] for q, c in one.findall(m[4])}) for m in map(row.match, lay.TS.read_text().splitlines()) if m}


def sheets_of(name, raw):
    """The sheets a figure's poses are cut from: file, the same on the golden board, poses, rows."""
    sheets = json.loads((HERE / "plan.json").read_text())["figures"][name]["sheets"]
    return [(raw / Path(s["file"]).name if (raw / Path(s["file"]).name).exists() else raw.parent.parent / s["file"], raw / f"{'player' if name == 'scuff' else name}{f'-{n}' if len(sheets) > 1 else ''}.gold.png", s["poses"], s.get("rows", 1)) for n, s in enumerate(sheets, 1)]


def main(raw):
    at = table(); done = []; OUT = lay.OUT / "gold"; OUT.mkdir(exist_ok=True)
    for name in ON_GOLD:
        size, cut = at[name]; page = Image.new("RGBA", size); had = 0; all_ = sheets_of(name, raw)
        if not any(new.exists() for _, new, *_ in all_): continue
        for was, new, poses, rows in all_:
            # A sheet that has no other stays as it is painted.
            if not new.exists(): new = was
            a = Image.open(was).convert("RGBA"); got = cuts(a, len(poses), rows); b, owner = aligned(a, Image.open(new).convert("RGBA").resize(a.size, Image.LANCZOS), got)
            for i, (pose, (x0, y0, x1, y1, mask)) in enumerate(zip(poses, got)):
                if pose not in cut: continue
                # A brush goes a little over the outline it follows, and no further.
                near = ndimage.binary_dilation(mask[y0:y1, x0:x1], iterations=7); part = b[y0:y1, x0:x1].copy(); part[..., 3] = np.where(near & (owner[y0:y1, x0:x1] == i), part[..., 3], 0)
                x, y, w, h, *_ = cut[pose]; page.paste(Image.fromarray(bleed(part.astype("uint8"))).resize((round(w), round(h)), Image.LANCZOS), (round(x), round(y))); had += 1
        page.save(OUT / f"{name}.webp", quality=86, method=5, alpha_quality=92, exact=True); done.append(f"{name} {had}")
    print("on the golden board:", ", ".join(done) or "nothing")


if __name__ == "__main__": main(Path(sys.argv[1]).resolve())
