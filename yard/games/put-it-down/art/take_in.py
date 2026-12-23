#!/usr/bin/env python3
"""A painted sheet into the pictures the board stands up: art/<name>.webp, and art/sizes.json, which says of each where its feet and its hands are.

  python3 games/put-it-down/art/take_in.py SHEET.png foe.sitter:sits,slides,stands [--tall 118,110,150]
  python3 games/put-it-down/art/take_in.py SHEET.png mover.0:low,hip,shoulder,high --scale 200 --hands 0.9,0.42/0.9,0.55/0.8,0.8/0.7,0.99
  python3 games/put-it-down/art/take_in.py SHEET.png bg.fight --whole [--wide 1920]

A sheet stands on one flat ground (tools/art/codex_image.py matte takes it away); what stands apart on it is cut apart, from left to right,
and named in that order. `--tall`: how high each stands on a board of 934 px; it is kept at twice that. `--scale`: how high the tallest
stands, the others as they were painted beside him. `--hands`: where each holds on, as a share of his width and of his height over his feet.
"""
import argparse, json, subprocess, sys, tempfile
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
TOOL = HERE.parents[2] / "tools/art/codex_image.py"


def spans(alpha, n):
    """The n widest runs of columns that hold anything, from left to right; a gap under 6 px does not part two."""
    full = np.flatnonzero((alpha > 40).sum(0) > 1)
    cuts = np.flatnonzero(np.diff(full) > 6)
    runs = list(zip(full[np.r_[0, cuts + 1]], full[np.r_[cuts, len(full) - 1]] + 1))
    # A crumb (a flying cap, a grain of rice) goes to the nearest figure.
    big = sorted(sorted(runs, key=lambda r: r[0] - r[1])[:n])
    if len(big) < n:
        sys.exit(f"{n} figures were named and {len(big)} stand apart")
    out = [list(b) for b in big]
    for r in runs:
        if r in big:
            continue
        i = min(range(n), key=lambda k: max(big[k][0] - r[1], r[0] - big[k][1]))
        out[i] = [min(out[i][0], r[0]), max(out[i][1], r[1])]
    return out


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("sheet")
    p.add_argument("names")
    p.add_argument("--tall")
    p.add_argument("--scale", type=int)
    p.add_argument("--hands")
    p.add_argument("--whole", action="store_true")
    p.add_argument("--wide", type=int, default=1920)
    a = p.parse_args()
    if a.whole:
        im = Image.open(a.sheet).convert("RGB")
        im = im.resize((a.wide, round(im.height * a.wide / im.width)), Image.LANCZOS)
        im.save(HERE / f"{a.names}.webp", quality=86, method=6)
        return print(a.names, im.size)
    base, _, poses = a.names.partition(":")
    poses = poses.split(",") if poses else [""]
    with tempfile.TemporaryDirectory() as tmp:
        cut = Path(tmp) / "cut.png"
        subprocess.run([sys.executable, str(TOOL), "matte", a.sheet, str(cut), "--key", "auto"], check=True, stdout=subprocess.DEVNULL)
        im = Image.open(cut).convert("RGBA")
    alpha = np.asarray(im)[..., 3]
    kept = HERE / "sizes.json"
    sizes = json.loads(kept.read_text()) if kept.exists() else {}
    talls = [int(t) for t in a.tall.split(",")] if a.tall else [150] * len(poses)
    cuts = [(x, np.flatnonzero((alpha[:, x[0]:x[1]] > 40).sum(1) > 1)) for x in spans(alpha, len(poses))]
    if a.scale:
        most = max(rows[-1] - rows[0] + 1 for _, rows in cuts)
        talls = [round(a.scale * (rows[-1] - rows[0] + 1) / most) for _, rows in cuts]
    hands = [[float(n) for n in h.split(",")] for h in a.hands.split("/")] if a.hands else [None] * len(poses)
    for ((x0, x1), rows), pose, tall, hand in zip(cuts, poses, talls, hands):
        one = im.crop((int(x0), int(rows[0]), int(x1), int(rows[-1]) + 1))
        w = round(one.width * tall / one.height)
        name = base + (f".{pose}" if pose else "")
        one.resize((2 * w, 2 * tall), Image.LANCZOS).save(HERE / f"{name}.webp", quality=88, method=6)
        sizes[name] = {**sizes.get(name, {}), "w": w, "h": tall, **({} if hand is None else {"hand": [round(hand[0] * w), round(hand[1] * tall)]})}
        print(name, w, tall)
    kept.write_text(json.dumps(dict(sorted(sizes.items())), indent=1) + "\n")


if __name__ == "__main__":
    main()
