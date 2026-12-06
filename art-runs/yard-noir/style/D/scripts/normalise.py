#!/usr/bin/env python3
"""Recipe step 7 plus G4 for style D: crop each matted sprite to its alpha box, snap its colours to the
character's palette, scale it by one constant per character taken from the idle pose, and record the feet anchor.

  python3 normalise.py            -> norm/<name>.png at mock scale, norm/report.json

Palette snap: every pixel with alpha goes to the nearest palette colour of that character. Neutral greys
(the belt's cut-gap lines) land on black. Alpha of 240 or more becomes 255.
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BLACK, CREAM, AMBER, GREEN = (13, 11, 10), (241, 230, 204), (227, 162, 59), (168, 198, 74)

# character -> (palette, idle sprite, idle figure height in px at 1920x1080)
CHARS = {
    "det": ([BLACK, CREAM, AMBER], "det_idle", 440),
    "hood": ([BLACK, CREAM], "hood_idle", 410),
    "thing": ([BLACK, CREAM, GREEN], "thing_idle", 600),
}


def bbox(alpha):
    ys, xs = np.where(alpha > 0)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def snap(rgba, palette):
    rgb = rgba[:, :, :3].astype(np.int32)
    pal = np.array(palette, np.int32)
    d = ((rgb[:, :, None, :] - pal[None, None, :, :]) ** 2).sum(-1)
    idx = d.argmin(-1)
    # Neutral greys are cut-gap lines the model drew in grey; nearest-colour would send mid-grey to amber.
    neutral = (rgb.max(-1) - rgb.min(-1)) < 32
    idx[neutral & (rgb.mean(-1) < 190)] = 0
    idx[neutral & (rgb.mean(-1) >= 190)] = 1
    out = rgba.copy()
    out[:, :, :3] = pal[idx]
    a = out[:, :, 3]
    a[a >= 240] = 255
    changed = (np.abs(rgb - pal[idx]).max(-1) > 24) & (rgba[:, :, 3] > 0)
    return out, idx, int(changed.sum())


def feet_x(alpha):
    """x centre of the bottom 4% of the figure: where the feet stand."""
    h = alpha.shape[0]
    band = alpha[int(h * 0.96):, :] > 128
    xs = np.where(band.any(0))[0]
    return float((xs.min() + xs.max()) / 2) if len(xs) else alpha.shape[1] / 2


def main():
    out_dir = ROOT / "norm"
    out_dir.mkdir(exist_ok=True)
    report = {}
    for char, (palette, idle, target_h) in CHARS.items():
        idle_a = np.array(Image.open(ROOT / "sprites" / f"{idle}.png").convert("RGBA"))[:, :, 3]
        x0, y0, x1, y1 = bbox(idle_a)
        scale = target_h / (y1 - y0)
        for p in sorted((ROOT / "sprites").glob(f"{char}_*.png")):
            rgba = np.array(Image.open(p).convert("RGBA"))
            bx = bbox(rgba[:, :, 3])
            crop = rgba[bx[1]:bx[3], bx[0]:bx[2]]
            snapped, idx, moved = snap(crop, palette)
            cream = (idx == 1) & (crop[:, :, 3] > 128)
            spot = (idx == 2) & (crop[:, :, 3] > 128) if len(palette) > 2 else np.zeros_like(cream)
            body = crop[:, :, 3] > 128
            im = Image.fromarray(snapped, "RGBA")
            size = (max(1, round(im.width * scale)), max(1, round(im.height * scale)))
            im = im.resize(size, Image.LANCZOS)
            im.save(out_dir / p.name)
            a = np.array(im)[:, :, 3]
            report[p.stem] = {
                "src_px": [int(bx[2] - bx[0]), int(bx[3] - bx[1])], "scale": round(float(scale), 4),
                "out_px": list(size), "feet_x": round(feet_x(a), 1),
                "cream_share": round(float(cream.sum() / body.sum()), 4),
                "spot_share": round(float(spot.sum() / body.sum()), 4),
                "snap_moved_px": moved, "snap_moved_share": round(moved / int(body.sum()), 4),
            }
    (out_dir / "report.json").write_text(json.dumps(report, indent=1) + "\n")
    for k, v in report.items():
        print(k, v)


if __name__ == "__main__":
    main()
