#!/usr/bin/env python3
"""Every picture's and every screen's measures in one table, by the art check's own measure.py (its colour of the whole
picture inside its alpha, and the plate edges where figures stand): red plus orange, near-black, the dominant band,
the hues held, chroma, strong colour, and for a place or a screen the edge share in the figure band.

  python3 table.py > ../measures/pictures.tsv
"""
import importlib.util
import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("m", HERE.parents[4] / "yard/tools/art/check/measure.py")
M = importlib.util.module_from_spec(spec)
spec.loader.exec_module(M)

rows = []
for d, kind in [(HERE.parent / "final", None), (HERE.parent / "screens", "screen")]:
    for f in sorted(d.glob("*.*")):
        if f.suffix not in (".webp", ".png"):
            continue
        im, alpha = M.open_image(str(f))
        c = M.colour(M.colour_pixels(im, alpha, (0, 1, 0, 1), False))
        sat = c["saturated"]
        shares = [c["bands"][b] / sat for b in M.BANDS] if sat else []
        held = math.exp(-sum(p * math.log(p) for p in shares if p > 0)) if sat else 0
        k = kind or f.name.split(".")[0]
        band = ""
        if k in ("bg", "screen"):
            e = M.plate_edges(im.convert("RGB")) if hasattr(M, "plate_edges") else None
            if e is not None:
                band = f"{e['edge_share_band']:.3f}"
        rows.append((f.name, k, c["bands"]["red"] + c["bands"]["orange"], c["black"], c["top_band"], held, c["chroma"], sat, band))
print("file\tkind\tred+orange\tnear-black\tdominant\thues\tchroma\tstrong\tedge band")
for r in rows:
    print(f"{r[0]}\t{r[1]}\t{r[2]:.3f}\t{r[3]:.3f}\t{r[4]}\t{r[5]:.2f}\t{r[6]:.1f}\t{r[7]:.3f}\t{r[8]}")
