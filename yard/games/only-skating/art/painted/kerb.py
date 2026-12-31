#!/usr/bin/env python3
"""The kerb at the foot of every page (client/kerb.tsx): its stone and its iron, each a length of 864 page px at twice that: python3 kerb.py RAW OUT

Every number of hers stands on it, so it is as dark and as even as the one before it was: `mean` and `most` are the lightness it has
on the whole and what its marks may be off that, of 255.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image


# A touch cooler than the wall over it, so that it keeps apart from the grip tape of her board under it.
COOL = np.array([.9, .985, 1.16])


def toned(im, mean, most):
    a = np.asarray(im.convert("RGB")).astype(float) * COOL; y = a @ np.array([.2126, .7152, .0722]); want = mean + np.clip((y - y.mean()) * 1.15, -most, most)
    return Image.fromarray(np.clip(a * (want / np.maximum(y, 1))[..., None], 0, 255).astype("uint8"))


def main():
    raw, out = Path(sys.argv[1]), Path(sys.argv[2])
    stone = Image.open(raw / "kerb-stone-1.png").crop((0, 330, 1536, 515)).resize((1728, 208), Image.LANCZOS); toned(stone, 58, 24).save(out / "thing.kerb_stone.webp", quality=84, method=6)
    # Its bright edge is painted broader than it is worn: the band is drawn together from above to below, and its scratches run level.
    iron = np.asarray(Image.open(raw / "kerb-iron-1.png").convert("RGB").crop((0, 12, 1536, 560)).resize((1728, 112), Image.LANCZOS)).astype(float)
    lit = np.clip((13 - np.arange(112)) / 4, 0, 1)[:, None, None]; iron = Image.fromarray(np.clip(iron * (1.25 + .3 * lit), 0, 235).astype("uint8")); iron.save(out / "thing.kerb_iron.webp", quality=84, method=6)
    for k in ("kerb_stone", "kerb_iron"): f = out / f"thing.{k}.webp"; print(k, Image.open(f).size, f.stat().st_size // 1000, "KB")


if __name__ == "__main__": main()
