"""Finish this draft's raw pictures into ../final, as `pnpm art:finals` finishes a style's (tools/art/finals.ts), for
pictures the game's art tables do not name yet (the synthesis moves the rows there).

  python3 finish.py

Figures are matted with the art tool's own matte (`codex_image.py matte`, into ../matte), cropped to their alpha, and
scaled by one constant a figure, taken from its idle, so the idle stands at its height in stage units (a unit is the
background's height). Every pose of a figure is padded to one canvas with the feet on one baseline and the middle of
the feet on one anchor, so swapping poses does not move it. Cards, panels and the sheet are kept whole; trophies are
cropped to their alpha and centred on a square. manifest.json says each figure's height, canvas, baseline, anchor,
facing and poses, in the finals' shape, so the art check and screens.py read it as they read final/gloss.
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
PX_PER_UNIT = 1882  # the finals' sprite pixels per stage unit (finals.ts), as final/gloss uses

# figure -> (height of its idle in stage units, facing). The Beast's is the kept style's 0.42.
FIGURES = {
    "player": (0.42, "right"),
    "keeper": (0.30, "right"),
    "thousand_eyes": (0.33, "left"),
    "every_warning": (0.44, "left"),
    "tall_thing": (0.70, "left"),
}


def matte(name):
    src, dst = RAW / f"{name}.png", MATTE / f"{name}.png"
    if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
        MATTE.mkdir(exist_ok=True)
        subprocess.run([sys.executable, str(TOOL), "matte", str(src), str(dst)], check=True, capture_output=True)
    return Image.open(dst).convert("RGBA")


def feet(im):
    """The middle of the feet: the mean x of the opaque pixels in the bottom 4% of the figure's rows."""
    a = im.getchannel("A")
    w, h = im.size
    band = max(2, int(h * .04))
    xs = [x for y in range(h - band, h) for x in range(w) if a.getpixel((x, y)) > 127]
    return sum(xs) / len(xs) if xs else w / 2


def figure(cid, height, facing):
    poses = [p for p in ("idle", "attack", "hit", "defeat") if (RAW / f"char.{cid}.{p}.png").exists()]
    if "idle" not in poses:
        return None
    crops = {}
    for p in poses:
        im = matte(f"char.{cid}.{p}")
        crops[p] = im.crop(im.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox())
    k = height * PX_PER_UNIT / crops["idle"].height
    scaled = {p: c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS) for p, c in crops.items()}
    anchors = {p: feet(s) for p, s in scaled.items()}
    left = max(anchors[p] for p in scaled)
    right = max(s.width - anchors[p] for p, s in scaled.items())
    pad = 8  # clear space on every side, so no figure touches its canvas's edge
    H = max(s.height for s in scaled.values()) + 2 * pad
    W = round(left + right) + 2 * pad
    anchor = round(left) + pad
    for p, s in scaled.items():
        canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        canvas.paste(s, (round(anchor - anchors[p]), H - pad - s.height), s)
        canvas.save(FINAL / f"char.{cid}.{p}.png")
    return {"height": height, "canvas": [W, H], "baseline": H - pad, "anchor": anchor, "facing": facing, "poses": poses}


def sidecars():
    """The image tool writes absolute paths into each picture's provenance file (ask T6-sidecar-paths). The repository is
    public: write them from the repository's root, and the account's home as ~, as the kept style's are."""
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
    for f in sorted(RAW.glob("*.png")):
        name = f.stem
        if name.startswith(("card.", "panel.")):
            im = Image.open(f).convert("RGB")
            im.save(FINAL / f"{name}.png")
        elif name.startswith("sheet."):
            Image.open(f).convert("RGB").save(FINAL / f"{name}.png")
        elif name.startswith("relic."):
            im = matte(name)
            im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox())
            side = max(im.size) + 16
            sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
            sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2), im)
            sq.resize((512, 512), Image.LANCZOS).save(FINAL / f"{name}.png")
    manifest = {
        "style": "draft-1",
        "stage": {"unit": "the background's height", "spritePxPerUnit": PX_PER_UNIT},
        "characters": chars,
        "people": {},
        "backgrounds": {},
        "casts": {},
    }
    (FINAL / "manifest.json").write_text(json.dumps(manifest, indent=1) + "\n")
    print("wrote final/manifest.json")


if __name__ == "__main__":
    main()
