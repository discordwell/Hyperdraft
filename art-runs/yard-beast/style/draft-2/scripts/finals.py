"""Gather the treatment's pictures into ../final/ for the art check: the matted figures and keepsakes (../sprites/),
the sheets, cards and panels as the tool made them (../raw/), and the drawn plates (compose.py writes bg.*).

  python3 finals.py
"""
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FINAL = ROOT / "final"
FINAL.mkdir(exist_ok=True)
n = 0
for src in sorted((ROOT / "sprites").glob("*.png")) + sorted(p for p in (ROOT / "raw").glob("*.png") if p.name.startswith(("sheet.", "card.", "panel."))):
    shutil.copy2(src, FINAL / src.name)
    n += 1
print(n, "pictures in final/, beside", len(list(FINAL.glob("bg.*.png"))), "drawn plates")
