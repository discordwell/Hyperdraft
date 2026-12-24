"""The leader of each deck as a relief for the floor of the court: `python reliefs.py <paintings> <cut-outs> <out>` (numpy, scipy, Pillow).

<paintings> holds <art>.jpg, <cut-outs> one or more <art>*.webp: the same picture with the figure cut out of it (the same size, or trimmed); where
there are several, what most of them hold to be the figure is. Nothing of its colour stays: what is written is light (white) and shade (ink) with
as much of each as the stone has there, so that it lies on any stone without a blend."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

SUN, STEEP, SIZE, GREY = (-0.5, -0.62, 0.6), 0.62, 512, np.array([0.299, 0.587, 0.114])
INK, LIGHT = (22, 26, 46), (255, 253, 242)


def mask(art: np.ndarray, cut: Path) -> np.ndarray:
    """How much of the painting the cut-out holds, laid back to where it was trimmed from."""
    own = np.asarray(Image.open(cut).convert("RGBA"), float)
    alpha, grey, (h, w), (H, W) = own[..., 3] / 255, own[..., :3] @ GREY, own.shape[:2], art.shape
    best = min(((np.abs(art[y:y + h:5, x:x + w:5] - grey[::5, ::5]) * (alpha[::5, ::5] > 0.8)).sum(), y, x) for y in range(H - h + 1) for x in range(W - w + 1)
               if (H - h) * (W - w) < 400 or not (x % 2 or y % 2))
    out = np.zeros((H, W))
    out[best[1]:best[1] + h, best[2]:best[2] + w] = alpha
    return out


def figure(masks: list[np.ndarray]) -> np.ndarray:
    m = nd.gaussian_filter(np.mean([x > 0.45 for x in masks], axis=0), 1.6) > 0.5
    lab, n = nd.label(m)
    size = nd.sum(m, lab, range(1, n + 1))
    m = np.isin(lab, 1 + np.flatnonzero(size > size.max() * 0.03))
    holes, n = nd.label(~m)
    small = 1 + np.flatnonzero(nd.sum(~m, holes, range(1, n + 1)) < 260)
    return nd.gaussian_filter((m | np.isin(holes, small)).astype(float), 1.1)


def shade(rgb: np.ndarray, m: np.ndarray) -> np.ndarray:
    """0 is flat stone, more is towards the sun. What a figure is light or dark by paint is evened out; folds and edges stay."""
    g, under = rgb @ GREY / 255, nd.gaussian_filter(m, 24) + 1e-3
    mean = nd.gaussian_filter(g * m, 24) / under
    spread = np.sqrt(nd.gaussian_filter(((g - mean) * m) ** 2, 24) / under)
    e = np.clip((g - mean) / (spread + 0.07), -1.8, 1.8) / 2
    pad = np.pad(m, 60)
    dome = nd.gaussian_filter(np.sqrt(np.clip(nd.distance_transform_edt(pad > 0.5) / 52, 0, 1)), 2.2)[60:-60, 60:-60]
    h = dome * 17 * m + (nd.gaussian_filter(e, 1.2) * 4.2 + nd.gaussian_filter(e, 5) * 7) * m
    gy, gx = np.gradient(h * STEEP)
    return (-gx * SUN[0] - gy * SUN[1] + SUN[2]) / np.sqrt(gx ** 2 + gy ** 2 + 1) - SUN[2]


def main(paintings: Path, cuts: Path, out: Path) -> None:
    door = json.loads((Path(__file__).parents[2] / "frontend/src/table/games/yugioh/door.json").read_text())
    for deck, [[_, art, *_], *_] in door.items():
        rgb = np.asarray(Image.open(paintings / f"{art}.jpg").convert("RGB"), float)
        m = figure([mask(rgb @ GREY, c) for c in sorted(cuts.glob(f"{art}*.webp"))])
        s = shade(rgb, m)
        rgba = np.zeros((*s.shape, 4))
        rgba[..., :3] = np.where(s[..., None] > 0, LIGHT, INK)
        rgba[..., 3] = np.clip(np.where(s > 0, s * 2.6, -s * 1.15), 0, 1) * 255
        im = Image.fromarray(np.uint8(rgba))
        im.resize((SIZE, SIZE), Image.LANCZOS).save(out / f"relief-{deck}.webp", quality=50, alpha_quality=45, method=6)
        figure_of = Image.fromarray(np.uint8(m * 255)).resize((192, 192), Image.LANCZOS)
        Image.merge("LA", (Image.new("L", figure_of.size, 0), figure_of)).save(out / f"figure-{deck}.webp", quality=40, alpha_quality=40, method=6)
        print(deck, (out / f"relief-{deck}.webp").stat().st_size)


if __name__ == "__main__":
    main(*map(Path, sys.argv[1:4]))
