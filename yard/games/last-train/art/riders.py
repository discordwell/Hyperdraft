"""Paint the Outrider's painted run (one sheet, four drawings of a stride, in the raspberry and green he was first painted
in) in the colours of the three who ride now, from their own paintings at rest, before art/strides.py cuts it:

    python art/riders.py <run.png> <folder of the painter's char.outrider*.idle.png> <out folder>

It writes char.<id>.run.png for each of the three. His stretched drawing is his picture at rest once more, so the
tones each part has there (his cloth, his skin, the pony's coat, its mane) are laid on those it has in the painting, light on
light and shade on shade, and in the other three drawings alike; its contour goes to the painting's contour. The three
paintings lie exactly on one another, so where a part is in the blue one it is in all.
"""
from pathlib import Path
import sys
import numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter, label
from skimage.color import lab2rgb, rgb2lab
from PIL import Image

IDS = ("outrider", "outrider_white", "outrider_yellow")
INK = 25  # what is darker than this is contour (Lab lightness); every thing in the pictures is closed off by it
STRETCHED = 2  # the drawing that is his picture at rest
CLOTH, VEST, HAIR, NECK, COAT, BLAZE, SLATE, HOOF, LEATHER, METAL, BONE, ROPE, SKIN, EYE = range(1, 15)
# Where the things of each part are in the paintings at rest, a point in each.
AT_REST = {
    CLOTH: [(1067, 236), (720, 225), (1058, 307), (850, 279), (810, 281), (782, 332), (720, 335), (208, 475), (188, 530), (1040, 597), (383, 539), (741, 613), (321, 570)],
    VEST: [(912, 363)],
    HAIR: [(454, 361), (316, 346), (261, 330), (265, 364), (567, 426), (1452, 511), (631, 475)],
    NECK: [(414, 438), (263, 432), (334, 469)],
    COAT: [(548, 632), (1269, 644), (314, 677), (1145, 710), (1430, 781)],
    SLATE: [(706, 197), (778, 193), (910, 481), (885, 653), (840, 777), (934, 774)],
    HOOF: [(1685, 780), (75, 782), (1583, 844), (150, 851)],
    LEATHER: [(353, 385), (310, 387), (344, 411), (316, 454), (462, 476), (1017, 494), (702, 491), (779, 547), (934, 566), (831, 668)],
    METAL: [(902, 385), (932, 399), (262, 503), (869, 755), (820, 742), (947, 749)],
    BONE: [(671, 176), (748, 177), (623, 243), (828, 350), (826, 418)],
    ROPE: [(991, 107), (549, 243)],
    SKIN: [(598, 185), (742, 271), (725, 445)],
}


def lab_of(im):
    return rgb2lab(im[..., :3] / 255.0)


def things(im):
    """Each thing closed off by contour, numbered, and the number of the nearest one for the contour's own px."""
    lab = lab_of(im)
    found, n = label((im[..., 3] > 128) & (lab[..., 0] > INK))
    size = np.bincount(found.ravel(), minlength=n + 1)
    keep = size >= 25
    keep[0] = False
    # An eye is small, and yellow.
    b = np.bincount(found.ravel(), lab[..., 2].ravel(), n + 1) / np.maximum(size, 1)
    keep |= (b > 15) & (size > 6)
    keep[0] = False
    found[~keep[found]] = 0
    near = distance_transform_edt(found == 0, return_distances=False, return_indices=True)
    return lab, found, found[tuple(near)]


def part_of(lab, ys, xs):
    """What a thing of the sheet is, by its colour and its place in its drawing (928 by 424)."""
    l, a, b = lab[ys, xs].mean(axis=0)
    x, y = xs.mean(), ys.mean()
    if b > 15 and len(xs) < 200:
        return EYE
    if a > 20:
        return CLOTH
    if a < 1 and len(xs) > 1000:
        return VEST
    if a > 12 and b > -2:
        jaw = y > 185 and x < 310 and len(xs) < 200
        return HAIR if not jaw and (l < 38 or y < 185 and l < 45) else NECK
    if y > 265 and b > -4:
        return COAT
    if b < -9.4:
        return SLATE if y < 300 or 405 < x < 490 and y < 357 else HOOF
    if b < -4:
        return METAL if l > 55 else HOOF if y > 335 else LEATHER
    if b < 0:
        return LEATHER
    return BONE if l > 70 else ROPE if a > 5.4 else SKIN


def parts(lab, found):
    """The part each px of a drawing of the sheet is of."""
    out = np.zeros(found.shape, int)
    for k in np.unique(found[found > 0]):
        ys, xs = np.nonzero(found == k)
        out[ys, xs] = part_of(lab, ys, xs)
    return split(lab, out, 11.5)


def split(lab, out, brown):
    """The pony's brown neck runs into its pale coat, and its blaze into its brown head, with no contour between."""
    l, a = gaussian_filter(lab[..., 0], 0.7), gaussian_filter(lab[..., 1], 0.7)
    # A thing's own rim is brown too, being half contour: neck is what hangs together with a wide piece away from the rim.
    coat = out == COAT
    dark = coat & (a > brown) & (l < 56)
    joined, _ = label(dark & inside(out > 0, 2))
    neck = np.isin(joined, np.unique(joined[inside(dark, 2) & (joined > 0)])) & (joined > 0)
    out[dark & (distance_transform_edt(~neck) <= 2)] = NECK
    out[(out == NECK) & (l > 58)] = BLAZE
    out[(out == SKIN) & (lab[..., 2] > 20)] = EYE
    vest = out == VEST
    out[vest & (l > 56) & (lab[..., 2] < 1)] = METAL
    return out


def at_rest(rest):
    """The part each px of the blue painting at rest is of."""
    lab, found, _ = things(rest)
    out = np.zeros(found.shape, int)
    for part, points in AT_REST.items():
        for x, y in points:
            assert found[y, x] > 0, f"nothing of part {part} at {x}, {y}"
            out[found == found[y, x]] = part
    return split(lab, out, 10)


def inside(mask, by):
    return distance_transform_edt(mask) > by


def tones(lab, mask, by):
    """A part's tones: its middle and how far it goes to light and shade, away from its edge."""
    on = inside(mask, by)
    if on.sum() < 40:
        on = mask
    px = lab[on]
    lo, mid, hi = np.percentile(px[:, 0], (10, 50, 90))
    return px, mid, max(hi - lo, 1.5)


def painted(sheet, seen, rests, rest_parts):
    """The sheet in the colours of one painting at rest."""
    rest = lab_of(rests)
    ink = (rests[..., 3] > 250) & (rest[..., 0] < 16)
    to_ink = np.median(rest[ink], axis=0)
    first = seen[STRETCHED]
    out = np.zeros((*sheet.shape[:2], 3))
    h, w = sheet.shape[0] // 2, sheet.shape[1] // 2
    was_ink = np.median(first["lab"][(first["alpha"] > 250) & (first["lab"][..., 0] < 16)], axis=0)
    lays = {}
    for p in range(1, EYE):
        here, there = first["parts"] == p, rest_parts == p
        if here.sum() < 20 or there.sum() < 40:
            continue
        _, mid, wide = tones(first["lab"], here, 1.5)
        px, to_mid, to_wide = tones(rest, there, 4)
        # The hue goes with the light: a line through its shade and its light.
        fit = [np.polyfit(px[:, 0], px[:, c], 1) if px[:, 0].std() > 1 else (0, np.median(px[:, c])) for c in (1, 2)]
        lays[p] = (mid, np.clip(to_wide / wide, 0.3, 1.8), to_mid, np.percentile(px[:, 0], (1, 99.5)), fit)
    for i, d in enumerate(seen):
        lab, of, near = d["lab"], d["parts"].copy(), d["near"]
        # Contour belongs to the thing beside it.
        bare = of == 0
        back = distance_transform_edt(bare, return_distances=False, return_indices=True)
        of = of[tuple(back)]
        low = np.zeros(near.max() + 1)
        for k in np.unique(near[near > 0]):
            on = (d["found"] == k)
            core = on & inside(on, 1.5)
            low[k] = np.percentile(lab[core if core.sum() > 15 else on][:, 0], 4)
        new = lab.copy()
        for p, (mid, by, to_mid, (least, most), fit) in lays.items():
            on = of == p
            l = lab[on][:, 0]
            floor = np.minimum(low[near[on]], mid)
            to = np.clip(to_mid + (np.maximum(l, floor) - mid) * by, least - 6, most + 1)
            c = np.stack([to, np.polyval(fit[0], np.clip(to, least, most)), np.polyval(fit[1], np.clip(to, least, most))], axis=1)
            # From a thing's darkest tone down it is the contour that shows.
            t = np.clip((floor - l) / np.maximum(floor - was_ink[0], 1), 0, 1)[:, None]
            new[on] = c * (1 - t) + to_ink * t
        # Where two parts meet with no contour between, their mixed px are of neither.
        sure = np.zeros(of.shape, bool)
        for pair in ((NECK, COAT), (NECK, BLAZE)):
            a, b = (distance_transform_edt(d["parts"] != p) for p in pair)
            sure |= (a <= 2) & (b <= 2) & (d["parts"] > 0)
        clear = (~sure & (d["parts"] > 0)).astype(float)
        weight = gaussian_filter(clear, 1.6)
        for c in range(3):
            soft = gaussian_filter(new[..., c] * clear, 1.6) / np.maximum(weight, 1e-6)
            new[..., c] = np.where(sure & (weight > 0.02), soft, new[..., c])
        # All round him runs the contour, and its own edge has nothing of his colours in it.
        new[(d["alpha"] > 0) & ~inside(d["alpha"] > 128, 1.5)] = to_ink
        out[(i // 2) * h:(i // 2 + 1) * h, (i % 2) * w:(i % 2 + 1) * w] = new
    rgb = np.clip(lab2rgb(out) * 255 + 0.5, 0, 255).astype(np.uint8)
    rgb = np.where(out.any(axis=-1, keepdims=True), rgb, sheet[..., :3])
    return np.dstack([rgb, sheet[..., 3]])


def main(run, rests, to):
    sheet = np.asarray(Image.open(run).convert("RGBA"))
    h, w = sheet.shape[0] // 2, sheet.shape[1] // 2
    seen = []
    for i in range(4):
        f = sheet[(i // 2) * h:(i // 2 + 1) * h, (i % 2) * w:(i % 2 + 1) * w]
        lab, found, near = things(f)
        seen.append({"lab": lab, "found": found, "near": near, "parts": parts(lab, found), "alpha": f[..., 3]})
    pictures = [np.asarray(Image.open(Path(rests) / f"char.{id}.idle.png").convert("RGBA")) for id in IDS]
    of = at_rest(pictures[0])
    for id, picture in zip(IDS, pictures):
        Image.fromarray(painted(sheet, seen, picture, of)).save(Path(to) / f"char.{id}.run.png")
        print(f"char.{id}.run.png")
    return seen, of


if __name__ == "__main__":
    main(*sys.argv[1:4])
