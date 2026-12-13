"""This draft's finals: the pictures the art check reads and the screens are built from, in ../final/.

  python3 finals.py      mattes and trims the figures, cuts the cars out of their two sheets, copies the cards,
                         panels and sheets, mattes the relics, draws the places (grounds.py), and writes
                         ../final/manifest.json

- A figure is matted with the image tool's own `matte` (yard/tools/art/codex_image.py), trimmed to its alpha, and kept
  at most 1400 px on its long side.
- The cars come from two sprite sheets, three cars each: each sheet's alpha splits into its cars, left to right, by
  their connected parts. A sheet keeps one scale for its three cars, so the manifest gives each car its height in the
  engine's units from its sheet's own scale.
- The manifest gives each figure its canvas, its baseline (the lowest opaque row), its anchor (the middle of what
  stands on the ground) and `units`: its height where a fight stands it, in units of the engine's height from rail to
  stack (judged by eye on each picture; the foes are drawn about one and a half times the train's scale, as a side-on
  fight draws its people larger than its machines).
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
DRAFT = HERE.parent
LANE = HERE.parents[4]
RAW, FINAL = DRAFT / "raw", DRAFT / "final"
TOOL = LANE / "yard/tools/art/codex_image.py"
LONG = 1400

# units: the figure's height (its alpha box) where a fight stands it, in engine heights (rail to stack top).
FIGURES = {
    "char.engine.idle": 1.0,
    "char.player.idle": 0.40,
    "char.player.attack": 0.44,
    "char.player.hit": 0.42,
    "char.villain.idle": 1.0,  # Act 3: he and his horse as tall as the engine (story 8.3): screens stand him on the train's unit
    "char.hand.idle": 0.78,
    "char.hand.attack": 0.74,
    "char.hand.hit": 0.80,
    "char.machine.idle": 0.92,
    "char.machine.attack": 0.92,
    "char.machine.hit": 0.95,
    "char.hound.idle": 0.48,
    "char.hound.attack": 0.50,
    "char.hound.hit": 0.48,
    "char.stoker.idle": 0.36,
}
# Each sheet's cars, left to right. The tool drew all six cars the same length in their sheets (about 680 px), so a
# car's scale is set by its length: every car is CAR_LENGTH engine heights long, and its height follows (judged by eye
# against the engine: a car's wheel about the tender's, the caboose's roof under the cab's).
CAR_SHEETS = {
    "sheet.cars_a": ("char.car_coal.idle", "char.car_hammer.idle", "char.car_dining.idle"),
    "sheet.cars_b": ("char.car_flat.idle", "char.car_boiler.idle", "char.car_caboose.idle"),
}
CAR_LENGTH = 0.85
PICTURES = ("card.coal_shovel", "card.full_steam", "card.dining_car", "card.steam_hammer", "card.coupling_rod", "card.runaway_boiler", "panel.intro_1", "panel.act3_open")
SHEETS = ("sheet.player", "sheet.villain")
RELICS = ("relic.headlamp", "relic.bell", "relic.whistle")


def alpha_box(im):
    return im.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox()


def stand(im):
    """The baseline and the anchor of a figure: its lowest opaque row, and the middle of its opaque pixels in the
    bottom tenth of its height."""
    a = im.getchannel("A").point(lambda v: 255 if v > 127 else 0)
    box = a.getbbox()
    h = box[3] - box[1]
    foot = a.crop((0, box[3] - max(4, h // 10), im.width, box[3]))
    fb = foot.getbbox()
    return box[3] - 1, round((fb[0] + fb[2]) / 2)


def matte(src):
    tmp = FINAL / f".{src.stem}.matte.png"
    out = subprocess.run([sys.executable, str(TOOL), "matte", str(src), str(tmp)], capture_output=True, text=True)
    if out.returncode != 0:
        raise SystemExit(f"matte failed on {src.name}: {out.stderr or out.stdout}")
    im = Image.open(tmp).convert("RGBA")
    tmp.unlink()
    return im


def trim(im, pad=4, long=LONG):
    im = im.crop(alpha_box(im))
    k = min(1.0, long / max(im.size))
    if k < 1:
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    canvas = Image.new("RGBA", (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0))
    canvas.paste(im, (pad, pad))
    return canvas, k


def cut_cars(sheet):
    """A sheet's cars, left to right: its alpha's three largest connected parts (each car with its wheels and
    couplings), each with the small pieces inside its box."""
    a = np.asarray(sheet.getchannel("A")) > 127
    closed = ndimage.binary_closing(a, iterations=6)
    lbl, n = ndimage.label(closed)
    sizes = ndimage.sum(closed, lbl, range(1, n + 1))
    keep = sorted(np.argsort(sizes)[-3:] + 1)
    boxes = []
    for k in keep:
        ys, xs = np.where(lbl == k)
        boxes.append((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    boxes.sort()
    return [sheet.crop(b) for b in boxes]


def cab_window(im):
    """The engine's open cab window: the largest hole (clear pixels the engine closes round) in the rear half of its
    alpha, where the cab stands; as [x0, y0, x1, y1] in the final's pixels."""
    a = np.asarray(im.getchannel("A")) > 127
    holes = ndimage.binary_fill_holes(a) & ~a
    lbl, n = ndimage.label(holes)
    best = None
    for k in range(1, n + 1):
        ys, xs = np.where(lbl == k)
        if xs.mean() > im.width * 0.6 or len(xs) < 200:
            continue
        if best is None or len(xs) > best[0]:
            best = (len(xs), [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1])
    return None if best is None else best[1]


def main():
    FINAL.mkdir(parents=True, exist_ok=True)
    manifest = {"by": "art-runs/yard-last-train/style/draft-2/compose/finals.py", "units": "engine heights, rail to stack top", "figures": {}, "painted": [], "drawn": []}
    for name, units in FIGURES.items():
        src = RAW / f"{name}.png"
        if not src.exists():
            print("not painted yet:", name)
            continue
        im, _ = trim(matte(src))
        im.save(FINAL / f"{name}.png")
        base, anchor = stand(im)
        manifest["figures"][name] = {"canvas": list(im.size), "baseline": base, "anchor": anchor, "units": units}
        manifest["painted"].append(name)
        print("final", name, im.size)
    eng = manifest["figures"].get("char.engine.idle")
    if eng is not None:
        eng["window"] = cab_window(Image.open(FINAL / "char.engine.idle.png"))
        print("cab window", eng["window"])
    manifest["sheets"] = {}
    for sheet_name, names in CAR_SHEETS.items():
        src = RAW / f"{sheet_name}.png"
        if not src.exists():
            print("not painted yet:", sheet_name)
            continue
        sheet = matte(src)
        cars = cut_cars(sheet)
        for name, car in zip(names, cars):
            im, k = trim(car)
            im.save(FINAL / f"{name}.png")
            base, anchor = stand(im)
            # the sheet's scale: its cars' height in sheet pixels, against the car wheel the size of the tender's
            box = alpha_box(car)
            px, length = box[3] - box[1], box[2] - box[0]
            manifest["figures"][name] = {"canvas": list(im.size), "baseline": base, "anchor": anchor, "sheet": sheet_name, "sheet_px": px, "sheet_length": length, "trim_scale": round(k, 4)}
            manifest["painted"].append(name)
            print("final", name, im.size)
        got = [manifest["figures"][n] for n in names if n in manifest["figures"]]
        if got:
            manifest["sheets"][sheet_name] = CAR_LENGTH / (sum(f["sheet_length"] for f in got) / len(got))  # engine units of one sheet pixel
            for f in got:
                f["units"] = round(manifest["sheets"][sheet_name] * f["sheet_px"], 4)
    for name in SHEETS + PICTURES:
        src = RAW / f"{name}.png"
        if not src.exists():
            print("not painted yet:", name)
            continue
        Image.open(src).convert("RGB").save(FINAL / f"{name}.png")
        manifest["painted"].append(name)
    for name in RELICS:
        src = RAW / f"{name}.png"
        if not src.exists():
            print("not painted yet:", name)
            continue
        im, _ = trim(matte(src), long=640)
        im.save(FINAL / f"{name}.png")
        manifest["painted"].append(name)
    import grounds  # noqa: E402  the places, drawn in code
    for name in grounds.PLACES:
        grounds.draw(name, 1920, 1080).save(FINAL / f"{name}.png")
        manifest["drawn"].append(f"{name}.png")
    (FINAL / "manifest.json").write_text(json.dumps(manifest, indent=1) + "\n")
    print("wrote final/manifest.json:", len(manifest["painted"]), "painted,", len(manifest["drawn"]), "drawn")


if __name__ == "__main__":
    main()
