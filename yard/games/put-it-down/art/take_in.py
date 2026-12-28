#!/usr/bin/env python3
"""A painted sheet into the pictures the board stands up: art/<name>.webp, and art/sizes.json, which says of each where its feet and its hands are.

  python3 games/put-it-down/art/take_in.py SHEET.png foe.sitter:sits,slides,stands [--tall 118,110,150]
  python3 games/put-it-down/art/take_in.py SHEET.png mover.0:low,hip,shoulder,high --scale 200 --hands 0.9,0.42/0.9,0.55/0.8,0.8/0.7,0.99
  python3 games/put-it-down/art/take_in.py SHEET.png bg.fight --whole [--wide 1920]

  python3 games/put-it-down/art/take_in.py SHEET.png          one of SHEETS below, painted again (after lid-a: bowl.py)

A sheet stands on one flat ground (tools/art/codex_image.py matte takes it away); what stands apart on it is cut apart, from left to right,
and named in that order. `--tall`: how high each stands on a board of 934 px (else as sizes.json has it, or 150); it is kept at twice that, or at
`--fine` times that, for what is also shown larger than it stands there (a thing on offer). `--scale`: how high the tallest
stands, the others as they were painted beside him. `--hands`: where each holds on, as a share of his width and of his height over his feet (- for one who does not).
`--without`: what was painted there and nobody asked for (a lost shoe, a wire), as boxes x,y,x,y
or shapes of more corners, in shares of the sheet; it goes first.
`--no-green`: nothing painted is green, so the green left between thin bars is the ground's, and is taken out of them.
`--soft`: for a sheet on pure green, or on pure magenta where the figure is green: how much of the ground is in each pixel is reckoned from its colour and taken out of it, so that
single hairs keep their edge.
"""
import argparse, json, subprocess, sys, tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
TOOL = HERE.parents[2] / "tools/art/codex_image.py"
# How each sheet was cut, so that one that is painted again needs no more than its path. How high each stands and what it holds on with stay as sizes.json has them.
SHEETS = {
    "sailor": "foe.sailor:stands,ties,slides", "night": "foe.night:stands,sits,slides", "girl": "foe.girl:stands,sits,slides",
    "sitter-does": "foe.sitter:climbs,hangs,sits.waits", "aunt-does": "foe.aunt:puts,walks,stands.waits", "boy-does": "foe.boy:climbs,sits.waits,stands.waits", "keeper-does": "foe.keeper:climbs,hangs,stands.waits",
    # Without a wire between her hands, a shoe that is off, and the blur of her fan.
    "widow-does": "foe.widow:climbs,hangs,stands.waits --without 0.4500,0.0343,0.4561,0.0470/0.4776,0.0343,0.5149,0.0470/0.5364,0.0343,0.5429,0.0470/0.5157,0.8693,0.5679,0.9454/0.6861,0.3235,0.6861,0.2091,0.7525,0.2091,0.7675,0.2204,0.7630,0.2279,0.7540,0.2338,0.7449,0.2346,0.7374,0.2367,0.7298,0.2421,0.7223,0.2501,0.7148,0.2619,0.7087,0.2764,0.7045,0.2868,0.7215,0.3088,0.7193,0.3235",
    "aunt-goes": "foe.aunt:slides,falls,struck", **{f"{w}-goes": f"foe.{w}:falls,struck,lands" for w in ("sitter", "widow", "keeper", "sailor", "night", "boy")}, "truck": "relic:truck --fine 6",
    # Till these come, stand_in.py has something in their place. The cabin in `lift.open` is found again by client/begins.tsx `CABIN`.
    "below": "man.below:hangs,goes,leans --fine 4", "notice": "note.house --fine 5", "forty": "girl.forty:plays,looks,cheers", "lift-open": "lift.open --fine 4", "room": "bg.room --whole", "find": "bg.find --whole",
    "lid-a": "relic:skate,bowl,cake --fine 6", "lid-b": "relic:sewing,ladder,thermos --fine 6",
}


def soft(im):
    """The sheet without its ground, pure green or pure magenta (whichever its corner is), by how much of that colour is in each pixel."""
    px = np.asarray(im).astype(float)
    r, g, b = px[..., 0], px[..., 1], px[..., 2]
    green = px[3, 3, 1] > px[3, 3, 0]
    over = g - np.maximum(r, b) if green else np.minimum(r, b) - g
    # The ground wavers a little, and a pink or a leaf has a little of it in its own colour: both ends are cut off.
    a = np.clip((1 - np.clip(over / np.median(over[:20]), 0, 1) - 0.08) / 0.84, 0, 1)
    ground = np.median(px[:20].reshape(-1, 3), 0)
    out = np.clip((px - (1 - a[..., None]) * ground) / np.maximum(a[..., None], 0.05), 0, 255)
    # What the ground threw on to the figure lies in the last pixels before its edge.
    edge = np.asarray(Image.fromarray((a * 255).astype("uint8")).filter(ImageFilter.MinFilter(5))) < 230
    most, mean = np.maximum(out[..., 0], out[..., 2]), (out[..., 0] + out[..., 2]) / 2
    if green:
        out[..., 1] = np.minimum(out[..., 1], np.where(edge, (most + 2 * mean) / 3, most))
    else:
        for c in (0, 2):
            out[..., c] = np.where(a < 0.9, np.minimum(out[..., c], np.maximum(out[..., 1] * 1.15, 40)), np.where(edge & (out[..., 2] > out[..., 1]), np.minimum(out[..., c], out[..., 1] * 1.3), out[..., c]))
    return Image.fromarray(np.dstack([out, a * 255]).round().astype("uint8"), "RGBA")


def figures(alpha, n):
    """Which of the n figures each pixel belongs to (1 to n, from left to right; 0: none). A figure is what hangs together; two may stand over
    the same column. A crumb (a flying cap, a grain of rice) goes to the figure whose box is nearest."""
    small = alpha[: alpha.shape[0] // 2 * 2, : alpha.shape[1] // 2 * 2].reshape(alpha.shape[0] // 2, 2, alpha.shape[1] // 2, 2).max((1, 3)) > 40
    marks, parts = np.zeros(small.shape, int), []
    for y, x in zip(*np.nonzero(small)):
        if marks[y, x]:
            continue
        marks[y, x], todo, box, size = len(parts) + 1, [(y, x)], [y, x, y, x], 0
        while todo:
            v, u = todo.pop()
            size += 1
            box = [min(box[0], v), min(box[1], u), max(box[2], v), max(box[3], u)]
            for q in range(max(v - 1, 0), min(v + 2, small.shape[0])):
                for r in range(max(u - 1, 0), min(u + 2, small.shape[1])):
                    if small[q, r] and not marks[q, r]:
                        marks[q, r] = len(parts) + 1
                        todo.append((q, r))
        parts.append((size, box))
    big = sorted(sorted(parts, reverse=True)[:n], key=lambda p: p[1][1])
    if len(big) < n:
        sys.exit(f"{n} figures were named and {len(big)} stand apart")
    far = lambda a, b: sum(max(a[d] - b[d + 2], b[d] - a[d + 2], 0) for d in (0, 1))
    whose = np.array([0] + [0 if p[0] < 4 else 1 + min(range(n), key=lambda k: (big[k] is not p, far(big[k][1], p[1]))) for p in parts])
    out = np.zeros(alpha.shape, int)
    full = whose[marks].repeat(2, 0).repeat(2, 1)
    out[: full.shape[0], : full.shape[1]] = full
    return out


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("sheet")
    p.add_argument("names", nargs="?")
    p.add_argument("--tall")
    p.add_argument("--scale", type=int)
    p.add_argument("--fine", type=int, default=2)
    p.add_argument("--hands")
    p.add_argument("--without")
    p.add_argument("--no-green", action="store_true")
    p.add_argument("--soft", action="store_true")
    p.add_argument("--whole", action="store_true")
    p.add_argument("--wide", type=int, default=1920)
    a = p.parse_args()
    if a.names is None:
        a = p.parse_args([a.sheet, *SHEETS[Path(a.sheet).stem.rsplit("-", 1)[0]].split()])
    if a.whole:
        im = Image.open(a.sheet).convert("RGB")
        im = im.resize((a.wide, round(im.height * a.wide / im.width)), Image.LANCZOS)
        im.save(HERE / f"{a.names}.webp", quality=86, method=6)
        return print(a.names, im.size)
    base, _, poses = a.names.partition(":")
    poses = poses.split(",") if poses else [""]
    with tempfile.TemporaryDirectory() as tmp:
        cut, sheet = Path(tmp) / "cut.png", Path(tmp) / "sheet.png"
        im = Image.open(a.sheet).convert("RGB")
        for shape in a.without.split("/") if a.without else []:
            n = [float(x) for x in shape.split(",")]
            at = [(x * im.width, y * im.height) for x, y in zip(n[::2], n[1::2])]
            (ImageDraw.Draw(im).rectangle if len(at) == 2 else ImageDraw.Draw(im).polygon)(at, fill=im.getpixel((3, 3)))
        im.save(sheet)
        if a.soft:
            im = soft(im)
        else:
            subprocess.run([sys.executable, str(TOOL), "matte", str(sheet), str(cut), "--key", "auto"], check=True, stdout=subprocess.DEVNULL)
            im = Image.open(cut).convert("RGBA")
    if a.no_green:
        px = np.asarray(im).copy()
        most = np.maximum(px[..., 0], px[..., 2])
        px[..., 1] = np.where(px[..., 1] > 0.95 * most, (0.62 * most).astype("uint8"), px[..., 1])
        im = Image.fromarray(px)
    alpha = np.asarray(im)[..., 3]
    kept = HERE / "sizes.json"
    sizes = json.loads(kept.read_text()) if kept.exists() else {}
    names = [base + (f".{pose}" if pose else "") for pose in poses]
    talls = [int(t) for t in a.tall.split(",")] if a.tall else [sizes.get(name, {}).get("h", 150) for name in names]
    whose = figures(alpha, len(poses))
    ones = []
    for i in range(1, len(poses) + 1):
        mine = np.asarray(im).copy()
        mine[whose != i] = 0
        one = Image.fromarray(mine)
        ones.append(one.crop(Image.fromarray(np.where(mine[..., 3] > 40, 255, 0).astype("uint8")).getbbox()))
    if a.scale:
        talls = [round(a.scale * one.height / max(o.height for o in ones)) for one in ones]
    hands = [None if h == "-" else [float(n) for n in h.split(",")] for h in a.hands.split("/")] if a.hands else [None] * len(poses)
    for one, name, tall, hand in zip(ones, names, talls, hands):
        w = round(one.width * tall / one.height)
        one.resize((a.fine * w, a.fine * tall), Image.LANCZOS).save(HERE / f"{name}.webp", quality=88, method=6)
        sizes[name] = {**sizes.get(name, {}), "w": w, "h": tall, **({} if hand is None else {"hand": [round(hand[0] * w), round(hand[1] * tall)]})}
        print(name, w, tall)
    kept.write_text(json.dumps(dict(sorted(sizes.items())), indent=1) + "\n")


if __name__ == "__main__":
    main()
