"""Puts what is cut and marked into the game: the pictures, heads.ts, and in figures.ts BROAD, TALL and FEET. python3 put.py"""
import json, re, subprocess
import numpy as np
from pathlib import Path
from PIL import Image
C = Path(__file__).resolve().parent; G = C.parent / "battle/yard/games/viviston"
marks = json.loads((C / "marks.json").read_text()); tall = json.loads((C / "tall.json").read_text())
print(subprocess.run(["nice", "-n", "10", "node", "client/art/bring.mjs", str(C / "cut"), "whole"], cwd=G, capture_output=True, text=True).stdout)
def head(id): x, _, mouth, wide = marks[id]; return f"[{x:g}, {round(mouth - 0.24 * wide, 3):g}, {wide:g}]"
p = G / "client/heads.ts"; t = p.read_text()
for id in marks: t, n = re.subn(rf"\b{id}: \[[^\]]*\]", f"{id}: {head(id)}", t); assert n == 1, id
p.write_text(t)
p = G / "client/comic/chapter/figures.ts"; t = p.read_text()
def table(name, of, t): return re.sub(rf"(const {name}: Readonly<Record<string, number>> = \{{)[^}}]*(\}})", lambda m: f"{m[1]} {', '.join(f'{k}: {v:g}' for k, v in sorted(of.items()))} {m[2]}", t)
had = {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", re.search(r"const BROAD[^{]*\{([^}]*)\}", t)[1])}
for id in marks: im = Image.open(G / f"client/art/whole/{id}.webp"); had[id] = round(im.width / im.height, 2)
t = table("BROAD", had, t); t = table("TALL", {k: v for k, v in tall.items() if k in marks or k == 'claire'}, t)
def feet(id):
    a = np.asarray(Image.open(G / f"client/art/whole/{id}.webp").convert("RGBA"))[..., 3] > 128; low = np.flatnonzero(a[int(a.shape[0] * 0.95):].any(0)); return f"{id}: [{low[0] / a.shape[1]:.2f}, {low[-1] / a.shape[1]:.2f}]"
t = re.sub(r"(const FEET[^=]*= \{)[^}]*(\})", lambda m: f"{m[1]} {', '.join(feet(id) for id in sorted({'claire', 'pim', *marks}))} {m[2]}", t)
p.write_text(t); print(len(marks), "in the game")
