"""Matte every generated figure and keepsake into ../sprites/ with the existing tool (codex_image.py matte), then trim.

  python3 sprites.py      one QC line of JSON a picture

The tool keeps a picture's real alpha. One figure came back with a soft dark glow in its alpha (the moth); a glow
pixel is dark, part-clear and more than 3 px from the figure's solid alpha, so it is cleared (the ink line's own soft
edge is kept), and the figure is trimmed to its alpha box with a small margin.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
TOOL = Path(__file__).resolve().parents[5] / "yard/tools/art/codex_image.py"


def luma(rgb):
    return 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]


def clean(path):
    im = Image.open(path).convert("RGBA")
    a = np.array(im).astype(np.float32)
    # a glow, not the ink line's soft edge: a dark, part-clear pixel more than 3 px from the figure's solid alpha
    far = ndimage.distance_transform_edt(a[..., 3] < 200) > 3
    halo = (a[..., 3] > 0) & (a[..., 3] < 200) & (luma(a[..., :3]) < 70) & far
    a[..., 3][halo] = 0
    a[..., 3][a[..., 3] < 40] = 0
    out = Image.fromarray(a.astype(np.uint8), "RGBA")
    box = out.getchannel("A").point(lambda v: 255 if v > 0 else 0).getbbox()
    m = 8
    box = (max(0, box[0] - m), max(0, box[1] - m), min(out.width, box[2] + m), min(out.height, box[3] + m))
    out.crop(box).save(path)
    return {"halo_px": int(halo.sum()), "box": box}


def hold_pink(path):
    """The Beast's magenta pink is his alone (document section 1). The tool puts a little of it in other mouths and
    ears; on any figure but his, a strong pink pixel (HSV hue 290 to 345 degrees, saturation over 0.45) is taken down
    to a dusty mauve (saturation 0.22). Returns how many pixels it changed."""
    im = Image.open(path).convert("RGBA")
    rgb = im.convert("RGB").convert("HSV")
    h, sat, v = [np.array(c).astype(np.int32) for c in rgb.split()]
    a = np.array(im.getchannel("A"))
    hue = h * 360 / 255
    m = (a > 0) & (hue >= 290) & (hue <= 345) & (sat > 115)
    sat[m] = 56
    out = Image.merge("HSV", [Image.fromarray(c.astype(np.uint8)) for c in (h, sat, v)]).convert("RGB")
    out.putalpha(im.getchannel("A"))
    out.save(path)
    return int(m.sum())


def main():
    for src in sorted((ROOT / "raw").glob("*.png")):
        if not src.name.startswith(("char.", "relic.")):
            continue
        dst = ROOT / "sprites" / src.name
        if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
            continue
        r = subprocess.run([sys.executable, str(TOOL), "matte", str(src), str(dst)], capture_output=True, text=True)
        if r.returncode != 0:
            print(src.name, "matte failed:", r.stderr.strip()[-300:])
            continue
        qc = clean(dst)
        if dst.name.startswith("char.") and not dst.name.startswith("char.beast."):
            qc["pink_held"] = hold_pink(dst)
        tool = json.loads(r.stdout.strip().splitlines()[-1]) if r.stdout.strip() else {}
        tool = {k: v for k, v in tool.items() if k not in ("src", "dst")}
        print(src.name, json.dumps(tool)[:160], json.dumps(qc))


if __name__ == "__main__":
    main()
