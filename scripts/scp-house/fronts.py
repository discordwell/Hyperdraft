"""fronts.py FOLDER : the fronts of three doors as they were painted (night-desk, front-desk, low-alarm .webp), taken apart so that they can open.

    python scripts/scp-house/fronts.py ~/painted/fronts        from the repository's root

The bolts lie across the seam. Each is cut out as a rod that can be shot back through its two clamps, the padlock in two pieces, and where they lay the door is made whole again
out of what stands above and below. Into `frontend/src/table/games/scp/fronts/`: NAME.webp without its bolts, NAME-rod-N.webp, night-desk-lock.webp and -hasp.webp, and
`fronts.json`: where all of it goes, in hundredths of the door."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

OUT = Path("frontend/src/table/games/scp/fronts")
WIDE = 1024
# in pixels of the painting: the rod from tip to tip and its height, and the inner and outer edges of the two clamps it runs through
BOLTS = {
    "front-desk": [((452, 578), (256, 280), (462, 477), (546, 562)), ((451, 578), (491, 515), (462, 477), (546, 562)), ((451, 576), (739, 763), (462, 477), (546, 562))],
    "night-desk": [((440, 816), (650, 683), (446, 481), (773, 807))],
}
SLAT = 59.4  # px from one slat of the shutter to the next
LOCK = {"body": (597, 721, 663, 784), "shackle": (604, 684, 656, 730), "hasp": (619, 642, 641, 704)}


def whole(px: np.ndarray, box: tuple, up: float, down: float) -> None:
    """Fill ``box`` with what stands ``up`` above it and ``down`` below it, the nearer the more."""
    x0, y0, x1, y1 = box
    for y in range(y0, y1):
        k = (y - y0 + 0.5) / (y1 - y0)
        px[y, x0:x1] = px[round(y - up), x0:x1] * (1 - k) + px[round(y + down), x0:x1] * k


def between(px: np.ndarray, box: tuple, grain: float) -> None:
    """Fill ``box`` from the row above it to the row below it: paint, the edge of a plate and the seam all run straight down."""
    x0, y0, x1, y1 = box
    over, under, noise = px[y0 - 4:y0 - 1, x0:x1].mean(0), px[y1 + 1:y1 + 4, x0:x1].mean(0), np.random.default_rng(7)
    for y in range(y0, y1):
        k = (y - y0 + 0.5) / (y1 - y0)
        px[y, x0:x1] = over * (1 - k) + under * k + noise.normal(0, grain, (x1 - x0, 1))


def rod(px: np.ndarray, across: tuple, high: tuple, left: tuple, right: tuple) -> Image.Image:
    """The whole rod: under its clamps it goes on as it is beside them."""
    x0, x1 = across
    y0, y1 = high
    cut = px[y0:y1, x0:x1].copy()
    bands = [left, right] + ([(LOCK["hasp"][0] - 2, LOCK["hasp"][1] + 2)] if x1 - x0 > 200 else [])  # and where the band of the lock lay round it
    for a, b in bands:
        w, at = b - a, a - x0
        src = cut[:, at + w + 1:at + 2 * w + 1] if a == left[0] else cut[:, at - w - 1:at - 1]
        cut[:, at:at + w] = src[:, ::-1]
    img = Image.fromarray(cut.clip(0, 255).astype("uint8")).convert("RGBA")
    big = Image.new("L", (img.width * 4, img.height * 4), 0)
    ImageDraw.Draw(big).rounded_rectangle((0, 5, big.width - 1, big.height - 6), radius=22, fill=255)
    img.putalpha(big.resize(img.size, Image.LANCZOS))
    return img


def piece(img: Image.Image, box: tuple, draw) -> Image.Image:
    x0, y0, x1, y1 = box
    big = Image.new("L", ((x1 - x0) * 4, (y1 - y0) * 4), 0)
    draw(ImageDraw.Draw(big), big.width, big.height)
    out = img.crop(box).convert("RGBA")
    out.putalpha(big.resize(out.size, Image.LANCZOS))
    return out


def main(folder: Path) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    told: dict = {}
    for name in ("night-desk", "front-desk", "low-alarm"):
        img = Image.open(folder / f"{name}.webp").convert("RGB")
        px, size = np.asarray(img).astype("float32").copy(), img.width
        part = lambda *n: [round(100 * x / size, 2) for x in n]
        rods = []
        for i, (across, high, left, right) in enumerate(BOLTS.get(name, [])):
            rod(px, across, high, left, right).save(OUT / f"{name}-rod-{i}.webp", quality=88)
            rods.append({"x": part(*across), "y": part(*high), "left": part(*left), "right": part(*right)})
        clean = px.copy()
        if name == "night-desk":
            b = LOCK
            full = piece(img, b["body"], lambda d, w, h: d.rounded_rectangle((2, 4, w - 6, h - 6), radius=12, fill=255))
            full.save(OUT / "night-desk-lock.webp", quality=88)
            top = (b["shackle"][0], b["hasp"][1], b["shackle"][2], b["shackle"][3])
            def bow(d, w, h):  # the bow of the lock, and the band round the rod that it hangs in
                y = (b["shackle"][1] - top[1]) * 4
                d.rounded_rectangle((2, y + 2, w - 3, h + 90), radius=98, fill=255)
                d.rounded_rectangle((34, y + 34, w - 35, h + 90), radius=66, fill=0)
                x = (b["hasp"][0] - top[0]) * 4
                d.rounded_rectangle((x + 3, 3, x + (b["hasp"][2] - b["hasp"][0]) * 4 - 6, (b["hasp"][3] - top[1]) * 4 - 6), radius=14, fill=255)
            piece(img, top, bow).save(OUT / "night-desk-hasp.webp", quality=88)
            told["lock"] = {"body": part(b["body"][0], b["body"][2]) + part(b["body"][1], b["body"][3]), "hasp": part(top[0], top[2]) + part(top[1], top[3])}
            whole(clean, (496, 636, 757, 700), 2 * SLAT, 2 * SLAT)
            whole(clean, (590, 636, 672, 800), 3 * SLAT, 3 * SLAT)
        for across, high, left, right in BOLTS.get(name, []):
            grain, low = 3.0, high[1] + (6 if name == "front-desk" else 4)
            edges = (across[0] - 1, left[0], left[1], right[0], right[1], across[1] + 1)
            inner = [(edges[0], edges[1]), (edges[2], edges[3]), (edges[4], edges[5])] if name == "front-desk" else [(edges[0], edges[1]), (edges[2], 496), (757, edges[3]), (edges[4], edges[5])]
            for a, b in inner:
                between(clean, (a, high[0] - 2, b, low), grain)
        Image.fromarray(clean.clip(0, 255).astype("uint8")).resize((WIDE, WIDE), Image.LANCZOS).save(OUT / f"{name}.webp", quality=80, method=6)
        told[name] = rods
    (OUT / "fronts.json").write_text(json.dumps(told, indent=1) + "\n")


if __name__ == "__main__":
    main(Path(sys.argv[1]).expanduser())
