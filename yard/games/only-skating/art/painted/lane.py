"""Behind the lane she rides, from the ledge up to twice her height, a place is out of focus, a good step darker than she is, and
has no small shapes of her size: else nobody finds her (the coordinator, 31 December 2026, of the larder's lit shelves). Every place is
ordered so (orders.py), brought to it here as far as light and focus go (`calms`), and measured (`seen`): her own outline
as she rides, on the far picture as the stage lays it, at a page 1440 wide and on a phone.
"""
import json, re
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
CLIENT = HERE.parents[1] / "client"
FAR = {"size": 2.5, "fills": 1.02, "ratio": 1024 / 1536}      # client/skin/cutouts/places.ts
SHE = {"x": .165, "tall": .279, "wide": 1.15}                  # her place across and her height on the stage; how much ground she covers, in heights
STAGES = {"desk": 1.86, "phone": 3.45}                         # how many times as wide as it is high the stage is
#: She is found where most of her outline is lighter than what lies behind it, by a good step, and where what lies there is calm beside her.
LIGHTER, SHARE, CALM = 1.3, .62, .5
LUM = np.array([.3, .59, .11])


def levels(key):
    """Where she rides and where the floor is, in shares of the stage's height from above, as spots.ts has them."""
    t = (CLIENT / "spots.ts").read_text(); base = dict(re.findall(r'"?([\w-]+)"?: \{ (hero: \{[^}]*\}, floor: [\d.]+)', t))
    row = re.search(rf'^  "?{re.escape(key)}"?: \{{ in: "([\w-]+)"(.*)$', t, re.M)
    # The Last Park is no spot of the map's: it has the levels of its own country.
    own = re.search(r"hero: \{ x: [\d.]+, y: ([\d.]+) \}, floor: ([\d.]+)", base[key] if row is None else row[2] if "hero:" in row[2] else base[row[1]])
    return float(own[1]), float(own[2])


def onto(a, hero, floor):
    """From a point of the stage to one of the far picture, both in shares."""
    size = max(FAR["size"], FAR["fills"] * a)
    return lambda x, y: (.5 + (x - .5) * a / size, .5 + (y - floor - .004) / (size * FAR["ratio"]))


def calms(im, hero, floor, her):
    """
    The far picture, out of focus and darker on her side of it, as little as does it: from its upper edge to its lower one, for the
    ground covers what lies below the ledge, and falling off so slowly to the middle that nobody sees where it begins.
    """
    if told("", seen(im, hero, floor, her))[0]: return im
    a = np.asarray(im).astype(float) / 255; h, w, _ = a.shape
    x1 = max(onto(wide, hero, floor)(.36, 0)[0] for wide in STAGES.values()) * w; xs = np.arange(w)
    mask = (1 / (1 + np.exp((xs - x1 - 60) / 62)))[None, :, None]; near = np.clip(mask * 1.6, 0, 1)
    soft = np.stack([ndimage.gaussian_filter(a[..., i], 8) for i in range(3)], -1); a = a * (1 - near) + soft * near
    lum = float(((a * LUM).sum(-1) * mask[..., 0]).sum() / (mask.sum() * h))
    for wants in (.2, .17, .145, .125, .105, .09, .075):
        k = min(1., wants / max(lum, 1e-3)); level = (a * LUM).sum(-1, keepdims=True) * k
        # What is brightest there is brought to the rest of it: a pale tin is as good as a pale face.
        calm = a * k * np.minimum(1, (wants * 2.2) / np.maximum(level, 1e-3)) ** .8
        out = Image.fromarray((np.clip(a * (1 - mask) + calm * mask, 0, 1) * 255).astype("uint8"))
        if told("", seen(out, hero, floor, her))[0]: break
    return out


def seen(im, hero, floor, her):
    """For each stage: how much of her outline is lighter than what lies behind it by a good step, and how loud that is beside her."""
    a = (np.asarray(im.convert("RGB")).astype(float) / 255 * LUM).sum(-1); H = 820 * .61; out = {}
    for name, wide in STAGES.items():
        tall = max(8, int(SHE["tall"] * H)); s = her.resize((round(her.width * tall / her.height), tall), Image.LANCZOS); p = np.asarray(s).astype(float) / 255
        x0, y0 = SHE["x"] * wide * H - s.width / 2, hero * H - tall; at = onto(wide, hero, floor); pad = 40
        ys, xs = np.mgrid[-pad:tall + pad, -pad:s.width + pad]; u, v = at((xs + x0) / (wide * H), (ys + y0) / H)
        back = ndimage.map_coordinates(a, [np.clip(v, 0, 1) * (a.shape[0] - 1), np.clip(1 - np.abs(1 - u % 2), 0, 1) * (a.shape[1] - 1)], order=1)
        on = np.zeros(back.shape, bool); on[pad:-pad, pad:-pad] = p[..., 3] > .6; lum = np.zeros(back.shape); lum[pad:-pad, pad:-pad] = (p[..., :3] * LUM).sum(-1) * .91
        edge = on & ~ndimage.binary_erosion(on, iterations=4); near = lambda f, m: ndimage.uniform_filter(f * m, 11) / np.maximum(ndimage.uniform_filter(m.astype(float), 11), 1e-3)
        mine, theirs = near(lum, on)[edge], near(back, ~on)[edge]; band = lambda f: ndimage.gaussian_filter(f, 2) - ndimage.gaussian_filter(f, 14)
        out[name] = (round(float((mine > LIGHTER * theirs + .015).mean()), 2), round(float(band(back)[~on].std() / max(1e-3, band(np.where(on, lum, lum[on].mean()))[on].std())), 2))
    return out


def her():
    """Scuff as she rides, cut out of her sheet."""
    t = (CLIENT / "skin/cutouts/sheets.ts").read_text(); row = re.search(r'"scuff": \{.*?"rides": \[([^\]]*)\]', t)[1]; x, y, w, h = [round(float(n)) for n in row.split(",")[:4]]
    return Image.open(HERE.parents[4] / "art-runs/yard-only-skating/final/vigil/cutouts/scuff.webp").convert("RGBA").crop((x, y, x + w, y + h))


def told(key, measured):
    """One line on a place, and whether she is found in it."""
    good = all(share >= SHARE and loud <= CALM for share, loud in measured.values())
    return good, f"{key}: " + ", ".join(f"{n} {int(s * 100)}% of her outline stands out, behind her {l} as loud as she is" for n, (s, l) in measured.items()) + ("" if good else "  <- SHE IS HARD TO FIND HERE")
