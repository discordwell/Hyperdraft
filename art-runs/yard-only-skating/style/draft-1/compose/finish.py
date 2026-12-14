"""Finish this draft's raw pictures into ../final, as `pnpm art:finals` finishes a style's (tools/art/finals.ts), for
pictures the game's art tables do not name yet.

  python3 finish.py

Figures are matted with the art tool's own matte (`codex_image.py matte`, into ../matte), cropped to their alpha and
scaled by one constant a figure, taken from its idle, so the idle stands at its height in stage units (a unit is the
background's height). Every pose of a figure is padded to one canvas with the feet on one baseline and the middle of
the feet on one anchor, so swapping poses does not move it. The hero's feet are her board's wheels.

Cards, panels, places and the sheet are kept whole; relics are cropped to their alpha and centred on a square.
manifest.json says each figure's height, canvas, baseline, anchor, facing and poses, in the finals' shape.
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
DRAFT = HERE.parent
RAW, MATTE, FINAL = DRAFT / "raw", DRAFT / "matte", DRAFT / "final"
TOOL = HERE.parents[4] / "yard/tools/art/codex_image.py"
sys.path.insert(0, str(TOOL.parent))
from paths import shown  # noqa: E402  (the repository is public: paths from its root, the home folder as ~)
PX_PER_UNIT = 1882  # the finals' sprite pixels per stage unit (finals.ts SPRITE_PX_PER_UNIT)

# figure -> (height of its idle in stage units, facing). Story 4 and 5.3: Scuff is small; the Unbending and the
# Greedyguts are giants; the Attendants are tall and thin; Wheels is small and old.
FIGURES = {
    "player": (0.27, "right"),
    "villain": (0.40, "left"),
    "unbending": (0.47, "left"),
    "levy": (0.33, "left"),
    "brute": (0.46, "left"),
    "attendant": (0.42, "left"),
    "wheels": (0.25, "right"),
}
POSES = ("idle", "attack", "hit", "defeat")


def matte(name):
    src, dst = RAW / f"{name}.png", MATTE / f"{name}.png"
    if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
        MATTE.mkdir(exist_ok=True)
        out = subprocess.run([sys.executable, str(TOOL), "matte", str(src), str(dst)], check=True, capture_output=True, text=True)
        qc = json.loads(out.stdout)
        qc.update(src=shown(qc["src"]), dst=shown(qc["dst"]))
        (MATTE / f"{name}.qc.json").write_text(json.dumps(qc) + "\n")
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
    poses = [p for p in POSES if (RAW / f"char.{cid}.{p}.png").exists()]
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
    baseline = H - pad
    for p, s in scaled.items():
        canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        canvas.paste(s, (round(anchor - anchors[p]), baseline - s.height), s)
        canvas.save(FINAL / f"char.{cid}.{p}.png")
    return {"height": height, "canvas": [W, H], "baseline": baseline, "anchor": anchor, "facing": facing, "poses": poses}


def relic(name):
    im = crop(matte(name))
    side = round(max(im.size) / .8)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(im, ((side - im.width) // 2, (side - im.height) // 2), im)
    canvas.save(FINAL / f"{name}.png")


def main():
    FINAL.mkdir(exist_ok=True)
    characters = {}
    for cid, (h, facing) in FIGURES.items():
        m = figure(cid, h, facing)
        if m is not None:
            characters[cid] = m
    for f in sorted(RAW.glob("*.png")):
        head = f.name.split(".")[0]
        if head in ("bg", "card", "panel", "sheet"):
            shutil.copy2(f, FINAL / f.name)
        elif head == "relic":
            relic(f.stem)
    manifest = {"note": "style draft-1's finals, made by compose/finish.py; one stage unit is the background's height",
                "spritePxPerUnit": PX_PER_UNIT, "characters": characters, "people": {}, "backgrounds": {}}
    (FINAL / "manifest.json").write_text(json.dumps(manifest, indent=1) + "\n")
    print(json.dumps({c: m["poses"] for c, m in characters.items()}))


if __name__ == "__main__":
    main()
