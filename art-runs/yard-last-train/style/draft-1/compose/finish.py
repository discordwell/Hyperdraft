"""Finish this draft's raw pictures into ../final, as `pnpm art:finals` finishes a style's (tools/art/finals.ts), for
pictures the game's art tables do not name yet.

  python3 finish.py

Figures are matted with the art tool's own matte (`codex_image.py matte`, into ../matte), cropped to their alpha, and
scaled by one constant a figure, taken from its idle, so the idle stands at its height in stage units (a unit is the
background's height). Every pose of a figure is padded to one canvas with the feet on one baseline and the middle of
the feet on one anchor, so swapping poses does not move it.

The train's parts (the engine and its cars) are figures too: in a fight the train stands where the hero stands (story
section 10, Combat). Every car is scaled to one length, `CAR_LENGTH` of the engine's, so the cars couple on in a row of
equal carriages whatever each carries; the bottom of a part's alpha is its wheels' tread, its baseline on the rail.

Cards, panels, plates and the sheet are kept whole; fittings are cropped to their alpha and centred on a square.
manifest.json says each figure's height, canvas, baseline, anchor, facing and poses, in the finals' shape.
"""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
DRAFT = HERE.parent
RAW, MATTE, FINAL = DRAFT / "raw", DRAFT / "matte", DRAFT / "final"
TOOL = HERE.parents[4] / "yard/tools/art/codex_image.py"
PX_PER_UNIT = 1882  # the finals' sprite pixels per stage unit (finals.ts)

# figure -> (height of its idle in stage units, facing)
FIGURES = {
    "player": (0.24, "right"),
    "villain": (0.60, "left"),
    "stoker": (0.16, "right"),
    "brand_hand": (0.42, "left"),
    "model_one": (0.36, "left"),
    "hound": (0.30, "left"),
    "herd": (0.20, "right"),
}
ENGINE_UNITS = 0.30  # the engine's height, stack to rail, in stage units
CAR_LENGTH = 0.42  # a car's length, coupler to coupler, as a share of the engine-and-tender's length
CARS = ["car_empty", "car_coal_shovel", "car_steam_hammer", "car_salvage_crew", "car_dining_car", "car_caboose"]


def matte(name):
    src, dst = RAW / f"{name}.png", MATTE / f"{name}.png"
    if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
        MATTE.mkdir(exist_ok=True)
        subprocess.run([sys.executable, str(TOOL), "matte", str(src), str(dst)], check=True, capture_output=True)
    return Image.open(dst).convert("RGBA")


def crop(im):
    return im.crop(im.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox())


def feet(im):
    """The middle of the feet: the mean x of the opaque pixels in the bottom 4% of the figure's rows."""
    a = im.getchannel("A")
    w, h = im.size
    band = max(2, int(h * .04))
    xs = [x for y in range(h - band, h) for x in range(0, w, 2) if a.getpixel((x, y)) > 127]
    return sum(xs) / len(xs) if xs else w / 2


def figure(cid, height, facing):
    poses = [p for p in ("idle", "attack", "hit", "defeat") if (RAW / f"char.{cid}.{p}.png").exists()]
    if "idle" not in poses:
        return None
    crops = {p: crop(matte(f"char.{cid}.{p}")) for p in poses}
    k = height * PX_PER_UNIT / crops["idle"].height
    scaled = {p: c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS) for p, c in crops.items()}
    anchors = {p: feet(s) for p, s in scaled.items()}
    left = max(anchors[p] for p in scaled)
    right = max(s.width - anchors[p] for p, s in scaled.items())
    pad = 8
    H = max(s.height for s in scaled.values()) + 2 * pad
    W = round(left + right) + 2 * pad
    anchor = round(left) + pad
    for p, s in scaled.items():
        canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        canvas.paste(s, (round(anchor - anchors[p]), H - pad - s.height), s)
        canvas.save(FINAL / f"char.{cid}.{p}.png")
    return {"height": height, "canvas": [W, H], "baseline": H - pad, "anchor": anchor, "facing": facing, "poses": poses}


def padded(im, pad=8):
    """A part on a canvas with clear space round it, so no part touches its canvas's edge."""
    out = Image.new("RGBA", (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0))
    out.paste(im, (pad, pad), im)
    return out


def train():
    """The engine at ENGINE_UNITS tall; every car at CAR_LENGTH of the engine's length, on the same scale of pixels."""
    out = {}
    if not (RAW / "char.engine.idle.png").exists():
        return out
    eng = crop(matte("char.engine.idle"))
    k = ENGINE_UNITS * PX_PER_UNIT / eng.height
    eng = eng.resize((round(eng.width * k), round(eng.height * k)), Image.LANCZOS)
    padded(eng).save(FINAL / "char.engine.idle.png")
    out["engine"] = {"height": ENGINE_UNITS, "canvas": [eng.width + 16, eng.height + 16], "baseline": eng.height + 8, "anchor": eng.width // 2 + 8, "facing": "right", "poses": ["idle"]}
    length = round(CAR_LENGTH * eng.width)
    for cid in CARS:
        if not (RAW / f"char.{cid}.idle.png").exists():
            continue
        car = crop(matte(f"char.{cid}.idle"))
        car = car.resize((length, round(car.height * length / car.width)), Image.LANCZOS)
        padded(car).save(FINAL / f"char.{cid}.idle.png")
        out[cid] = {"height": round(ENGINE_UNITS * car.height / eng.height, 4), "canvas": [car.width + 16, car.height + 16], "baseline": car.height + 8, "anchor": car.width // 2 + 8, "facing": "right", "poses": ["idle"]}
    return out


def sidecars():
    """The image tool's provenance files: every path from the repository's root, the home folder as ~ (paths.py)."""
    repo, home = str(HERE.parents[4]) + "/", str(Path.home())
    for f in [*RAW.glob("*.json"), *(DRAFT / "rejected").glob("*.json")]:
        t = f.read_text()
        u = t.replace(repo, "").replace(home, "~")
        if u != t:
            f.write_text(u)


def main():
    sidecars()
    FINAL.mkdir(exist_ok=True)
    chars = {}
    for cid, (h, facing) in FIGURES.items():
        m = figure(cid, h, facing)
        if m:
            chars[cid] = m
            print("finished", cid, m["poses"])
    chars.update(train())
    for f in sorted(RAW.glob("*.png")):
        name = f.stem
        if name.startswith(("card.", "panel.", "bg.", "sheet.")):
            Image.open(f).convert("RGB").save(FINAL / f"{name}.png")
        elif name.startswith("relic."):
            im = crop(matte(name))
            side = max(im.size) + 16
            sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
            sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2), im)
            sq.resize((512, 512), Image.LANCZOS).save(FINAL / f"{name}.png")
    manifest = {
        "style": "draft-1",
        "stage": {"unit": "the background's height", "spritePxPerUnit": PX_PER_UNIT},
        "characters": chars,
        "people": {},
        "backgrounds": {f.stem.split(".", 1)[1]: {} for f in sorted(RAW.glob("bg.*.png"))},
        "casts": {},
    }
    (FINAL / "manifest.json").write_text(json.dumps(manifest, indent=1) + "\n")
    print("wrote final/manifest.json:", ", ".join(chars))


if __name__ == "__main__":
    main()
