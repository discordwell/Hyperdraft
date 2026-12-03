#!/usr/bin/env python3
"""The pixel half of `pnpm art:finals` (finals.ts): it measures and renders, and decides no geometry.

  finals.py measure JOBS.json [-j N]   one line of JSON per job, in order
  finals.py render OPS.json [-j N]     one line of JSON per op, in order
  finals.py sheet FINALS_DIR [--bg bg/district/flats] [--to sheet.png]
                                       a contact sheet to look at: each character's poses on one background

measure: each job is {"raw", "alpha", "matte"?, "work"?}. An alpha job is matted first (PROBE.md recipe 3):
its existing matte when one is at "matte" and is no older than the raw, else codex_image.matte(raw, work),
never over the raw file (recipe 8). It reports the image's size and, for an alpha job, the alpha box
[left, top, right, bottom) and feet_x, the middle of the alpha in the box's bottom 6% of rows (the same
rule the client's stage used, stage/actors.ts), plus the matte's components and whether the box touches
the canvas edge (a figure the generator cut).

render: each op is {"src", "out", "box"?, "size", "canvas", "at", "alpha"}: crop src to box (whole image
when absent), resize to size (Lanczos), paste at `at` on a canvas of `canvas` (transparent for alpha), and
write out.webp. An alpha image is written as WebP only when the decoded WebP's alpha equals the canvas's
alpha exactly; otherwise as out.png. Whichever is written, the other extension's file is removed, so a
rerun converges. No op mirrors, rotates or flips an image.
"""
import argparse
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from io import BytesIO
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

QUALITY = 88
FEET_BAND = 0.06


def feet_x(alpha, box):
    """The middle of the alpha in the bottom FEET_BAND of the box's rows, in image pixels."""
    from PIL import Image
    left, top, right, bottom = box
    band = max(1, round((bottom - top) * FEET_BAND))
    rows = alpha.crop((left, bottom - band, right, bottom)).point(lambda v: 255 if v else 0)
    cols = list(rows.resize((right - left, 1), Image.BOX).tobytes())
    total = sum(cols)
    if total == 0:
        return (left + right) / 2
    return left + sum((x + 0.5) * c for x, c in enumerate(cols)) / total


def measure(job):
    from PIL import Image
    raw = Path(job["raw"])
    if not job["alpha"]:
        with Image.open(raw) as im:
            return {"src": str(raw), "size": list(im.size)}
    matte = Path(job["matte"]) if job.get("matte") else None
    out = {}
    if matte is not None and matte.exists() and matte.stat().st_mtime >= raw.stat().st_mtime:
        src, out["matte"] = matte, "existing"
    else:
        from codex_image import matte as make_matte
        src = Path(job["work"])
        src.parent.mkdir(parents=True, exist_ok=True)
        rep = make_matte(raw, src)
        out.update(matte="made", components=rep["components"], alpha_kind=rep["alpha"])
    with Image.open(src) as im:
        alpha = im.convert("RGBA").getchannel("A")
        box = alpha.getbbox()
        w, h = im.size
    if box is None:
        return {"src": str(src), "size": [w, h], "box": None, **out}
    out.update(src=str(src), size=[w, h], box=list(box), feet_x=round(feet_x(alpha, box), 2),
               cut=[side for side, hit in (("left", box[0] == 0), ("top", box[1] == 0), ("right", box[2] == w), ("bottom", box[3] == h)) if hit])
    return out


def encode_webp(im):
    b = BytesIO()
    if im.mode == "RGBA":
        im.save(b, "WEBP", quality=QUALITY, alpha_quality=100, method=6)
    else:
        im.save(b, "WEBP", quality=QUALITY, method=6)
    return b.getvalue()


def render(op):
    from PIL import Image
    with Image.open(op["src"]) as src:
        im = src.convert("RGBA" if op["alpha"] else "RGB")
    if op.get("box"):
        im = im.crop(tuple(op["box"]))
    size = tuple(op["size"])
    if im.size != size:
        im = im.resize(size, Image.LANCZOS)
    canvas_size = tuple(op["canvas"])
    if canvas_size != size or tuple(op["at"]) != (0, 0):
        canvas = Image.new(im.mode, canvas_size, (0, 0, 0, 0) if op["alpha"] else (0, 0, 0))
        canvas.paste(im, tuple(op["at"]))
        im = canvas
    out = Path(op["out"])
    out.parent.mkdir(parents=True, exist_ok=True)
    data = encode_webp(im)
    fmt = "webp"
    if op["alpha"]:
        with Image.open(BytesIO(data)) as back:
            if back.convert("RGBA").getchannel("A").tobytes() != im.getchannel("A").tobytes():
                fmt = "png"
    if fmt == "png":
        b = BytesIO()
        im.save(b, "PNG", optimize=True)
        data = b.getvalue()
    path = out.with_name(f"{out.name}.{fmt}")
    path.write_bytes(data)
    twin = out.with_name(f"{out.name}.{'png' if fmt == 'webp' else 'webp'}")
    if twin.exists():
        twin.unlink()
    return {"file": path.name, "bytes": len(data), "size": list(im.size)}


def final(out_dir, name):
    for ext in ("webp", "png"):
        p = Path(out_dir) / f"{name}.{ext}"
        if p.exists():
            return p
    return None


def sheet(out_dir, bg_key, dest, height=540):
    """Each character's poses side by side on one background, drawn from the manifest the way the stage would
    draw them: the background whole at `height` px, every canvas scaled by height / spritePxPerUnit with its
    anchor on a slot and its baseline on the feet line. The detective's idle stands at x 0.17 for scale. A red
    line marks the feet line and a cyan tick each anchor, so a pose that floats, sinks or slides shows."""
    from PIL import Image, ImageDraw
    man = json.loads((Path(out_dir) / "manifest.json").read_text())
    st = man["stage"]
    bg_file = final(out_dir, bg_key.replace("/", "."))
    if bg_file is None:
        raise SystemExit(f"no final for {bg_key} in {out_dir}")
    with Image.open(bg_file) as b:
        plate = b.convert("RGBA").resize((round(height * b.width / b.height), height), Image.LANCZOS)
    k = height / st["spritePxPerUnit"]
    feet = round(st["feet"] * height)
    rows = []
    for who, c in man["characters"].items():
        if "shows" in c:
            continue
        poses = c["poses"]
        row = plate.copy()
        d = ImageDraw.Draw(row)
        lead = ["augie:idle"] if who != "augie" else []
        items = lead + [f"{who}:{p}" for p in poses]
        xs = [st["detectiveX"]] + [0.3 + 0.68 * (i + 0.5) / len(poses) for i in range(len(poses))] if lead else [0.06 + 0.9 * (i + 0.5) / len(poses) for i in range(len(poses))]
        for item, fx in zip(items, xs):
            name, pose = item.split(":")
            cc = man["characters"][name]
            f = final(out_dir, f"char.{name}.{pose}")
            with Image.open(f) as im:
                sp = im.convert("RGBA").resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
            ax = round(fx * row.width)
            row.alpha_composite(sp, (round(ax - cc["anchor"] * k), round(feet - cc["baseline"] * k)))
            d.line((ax, feet - 6, ax, feet + 6), fill=(0, 255, 255, 255), width=1)
            d.text((ax - 20, feet + 10), pose, fill=(255, 255, 255, 255))
        d.line((0, feet, row.width, feet), fill=(255, 0, 0, 255), width=1)
        d.rectangle((0, 0, 8 * len(who) + 8, 16), fill=(0, 0, 0, 255))
        d.text((4, 2), who, fill=(255, 255, 255, 255))
        rows.append(row.convert("RGB"))
    out = Image.new("RGB", (rows[0].width, sum(r.height for r in rows)))
    for i, r in enumerate(rows):
        out.paste(r, (0, i * r.height))
    out.save(dest)
    return {"sheet": str(dest), "characters": len(rows)}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=("measure", "render", "sheet"))
    ap.add_argument("jobs", help="the jobs file, or for sheet the finals folder")
    ap.add_argument("-j", type=int, default=4, help="processes at once (default 4)")
    ap.add_argument("--bg", default="bg/district/flats", help="sheet: the background key to stand the poses on")
    ap.add_argument("--to", help="sheet: the PNG to write (default <folder>/sheet.<bg>.png)")
    a = ap.parse_args(argv)
    if a.cmd == "sheet":
        dest = a.to or str(Path(a.jobs) / f"sheet.{a.bg.replace('/', '.')}.png")
        print(json.dumps(sheet(a.jobs, a.bg, dest)))
        return 0
    jobs = json.loads(Path(a.jobs).read_text())
    fn = measure if a.cmd == "measure" else render
    if a.j <= 1 or len(jobs) <= 1:
        results = map(fn, jobs)
        for r in results:
            print(json.dumps(r), flush=True)
        return 0
    with ProcessPoolExecutor(min(a.j, os.cpu_count() or 1)) as ex:
        for r in ex.map(fn, jobs):
            print(json.dumps(r), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
