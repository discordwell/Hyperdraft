#!/usr/bin/env python3
"""Art-acts (2026-12-05): look at Acts 2 and 3's pictures alone and in place, before and after the finals.

  acts_look.py alone OUT.png STEM...            each raw image (matte where one exists) on grey, in a grid, at --cell px
  acts_look.py place OUT.png PLATE [--augie POSE] [--enemies a,b,c] [--people id@x[@lift],...] [--width 1440]

`place` stands figures on a plate as the stage does (finals.ts STAGE: heads at 0.40, feet at 0.82, the detective at
0.17, enemies at 0.62, 0.77, 0.92; a bystander at 85% of its height): a stem's figure is read from final/B when
manifest.json lists it, else from matte/B or raw/B, cropped to its alpha box and scaled to its share of the
detective (acts.ts, people.ts and finals.ts HEIGHTS, read from shares.json beside this script, written by
`node acts_shares.ts`). A PLATE is a stem under final/B (bg.case.x) or raw/B.
"""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
RUNS = HERE.parents[1]
FINAL, MATTE, RAW = RUNS / "final" / "B", RUNS / "matte" / "B", RUNS / "raw" / "B"
FEET, HEAD = 0.82, 0.40
DEPTH = FEET - HEAD
ENEMY_X = (0.62, 0.77, 0.92)


def find(stem):
    for d, exts in ((FINAL, ("webp", "png")), (MATTE, ("png",)), (RAW, ("png",))):
        for e in exts:
            p = d / f"{stem}.{e}"
            if p.exists():
                return p
    return None


def shares():
    p = HERE / "shares.json"
    return json.loads(p.read_text()) if p.exists() else {}


def figure(stem, share, plate_h, scale=1.0):
    """The figure cropped to its alpha box, scaled so its box is share x the detective's height; and its feet's x within it."""
    p = find(stem)
    if p is None:
        raise SystemExit(f"no image for {stem}")
    im = Image.open(p).convert("RGBA")
    box = im.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
    im = im.crop(box)
    h = max(1, round(share * DEPTH * plate_h * scale))
    w = max(1, round(im.width * h / im.height))
    im = im.resize((w, h), Image.LANCZOS)
    a = im.getchannel("A")
    rows = range(max(0, h - max(3, h // 30)), h)
    xs = [x for y in rows for x in range(w) if a.getpixel((x, y)) > 128]
    feet = sum(xs) / len(xs) if xs else w / 2
    return im, feet


def place(args):
    plate = Image.open(find(args.plate)).convert("RGBA")
    W = args.width
    plate = plate.resize((W, round(plate.height * W / plate.width)), Image.LANCZOS)
    H = plate.height
    sh = shares()
    canvas = plate.copy()

    def stand(stem, share, x, lift=0.0, scale=1.0):
        im, feet = figure(stem, share, H, scale)
        fy = (FEET - lift * DEPTH) * H
        canvas.alpha_composite(im, (round(x * W - feet), round(fy - im.height)))

    for spec in [s for s in (args.people or "").split(",") if s]:
        parts = spec.split("@")
        pid, x = parts[0], float(parts[1])
        lift = float(parts[2]) if len(parts) > 2 else 0.0
        up = 0.15 * DEPTH + lift * DEPTH
        k = max(0.3, 1 - up / DEPTH)
        stem = f"{pid}.idle" if pid.startswith("char.") else f"person.{pid}"
        share = sh.get(stem.split(".")[1] if stem.startswith("char.") else f"person:{pid}", 1.0)
        stand(stem, share, x, lift + 0.15, 0.85 * k)
    stand(f"char.augie.{args.augie}", 1.0, args.augie_x)
    for i, e in enumerate([e for e in (args.enemies or "").split(",") if e]):
        cid, _, pose = e.partition(":")
        stand(f"char.{cid}.{pose or 'idle'}", sh.get(cid, 1.0), ENEMY_X[i])
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(out)


def alone(args):
    ims = []
    for stem in args.stems:
        p = find(stem) if not args.raw else (MATTE / f"{stem}.png" if (MATTE / f"{stem}.png").exists() else RAW / f"{stem}.png")
        if p is None or not p.exists():
            print(f"missing {stem}")
            continue
        im = Image.open(p).convert("RGBA")
        box = im.getchannel("A").getbbox() if im.getchannel("A").getextrema()[0] < 255 else None
        if box:
            im = im.crop(box)
        im.thumbnail((args.cell, args.cell), Image.LANCZOS)
        bg = Image.new("RGBA", (args.cell, args.cell + 18), (150, 150, 150, 255))
        bg.alpha_composite(im, ((args.cell - im.width) // 2, args.cell - im.height))
        ImageDraw.Draw(bg).text((4, args.cell + 3), stem[:40], fill=(0, 0, 0, 255))
        ims.append(bg)
    cols = min(args.cols, len(ims))
    rows = (len(ims) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * args.cell, rows * (args.cell + 18)), (60, 60, 60))
    for i, im in enumerate(ims):
        sheet.paste(im.convert("RGB"), ((i % cols) * args.cell, (i // cols) * (args.cell + 18)))
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    sheet.save(args.out)


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("alone")
    a.add_argument("out")
    a.add_argument("stems", nargs="+")
    a.add_argument("--cell", type=int, default=300)
    a.add_argument("--cols", type=int, default=6)
    a.add_argument("--raw", action="store_true")
    p = sub.add_parser("place")
    p.add_argument("out")
    p.add_argument("plate")
    p.add_argument("--augie", default="idle")
    p.add_argument("--augie-x", type=float, default=0.17)
    p.add_argument("--enemies")
    p.add_argument("--people")
    p.add_argument("--width", type=int, default=1440)
    args = ap.parse_args()
    (alone if args.cmd == "alone" else place)(args)


if __name__ == "__main__":
    main()
