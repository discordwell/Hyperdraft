"""fronts.py FOLDER ... : the fronts of doors as they were painted (night-desk, front-desk, low-alarm, zero, labyrinth, hallway .webp), taken apart so that they can open.

    python scripts/scp-house/fronts.py ~/painted/fronts        from the repository's root

The bolts lie across the seam. Each is cut out as a rod that can be shot back through its two clamps, the padlock in two pieces, and where they lay the door is made whole again
out of what stands above and below. The wheel of `zero` comes off its plate and the plate off the concrete, the ribbon of `labyrinth` off its drawers in two halves with the lead
seal between them, the linen of `theater` off its windows, the bars of `lattice` off the plaster, the beams of `lastdoor` off its planks, the window of `vault` and its gears, the lid of
`rook`, the horns of `siren`, the blade of `guillotine`; `hallway`, `team` and `choir` are whole, for their doors and shields are cut out on the page, and screens are only lit. Into `frontend/src/table/games/scp/fronts/`: NAME.webp without its bolts, NAME-rod-N.webp, night-desk-lock.webp and -hasp.webp, and
`fronts.json`: where all of it goes, in hundredths of the door. `house.webp` and `house-tall.webp`: all of them, small, as the house shows them."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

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


def save(px: np.ndarray, alpha: np.ndarray | None, box: tuple, name: str, scale: float = WIDE / 1254) -> None:
    """What of ``px`` lies in ``box`` and under ``alpha`` (0..1), as a piece of its own."""
    x0, y0, x1, y1 = box
    img = Image.fromarray(px[y0:y1, x0:x1].clip(0, 255).astype("uint8")).convert("RGBA")
    if alpha is not None:
        img.putalpha(Image.fromarray((alpha[y0:y1, x0:x1].clip(0, 1) * 255).astype("uint8")))
    img.resize((round((x1 - x0) * scale), round((y1 - y0) * scale)), Image.LANCZOS).save(OUT / f"{name}.webp", quality=84, method=6)


def drawn(size: int, draw, soft: float = 0.6) -> np.ndarray:
    """A mask of the whole painting, 0..1, drawn at four times its size."""
    big = Image.new("L", (size * 2, size * 2), 0)
    draw(ImageDraw.Draw(big), 2)
    return np.asarray(big.resize((size, size), Image.LANCZOS).filter(ImageFilter.GaussianBlur(soft))).astype("float32") / 255


HUB, PLATE, RIM = (626.5, 609.0), (286.5, 293.5), (242.0, 247.0)
# what one sees of the plate between the spokes, in halves of a pixel from (310, 295)
WINDOWS = [
    [(588, 235), (592, 300), (588, 380), (583, 440), (575, 490), (555, 515), (530, 530), (500, 532), (460, 520), (400, 498), (340, 480), (295, 462), (280, 440), (282, 410), (300, 370), (330, 330), (370, 292),
     (420, 260), (480, 237), (540, 224), (572, 224)],
    [(684, 235), (680, 300), (682, 380), (684, 440), (692, 490), (712, 515), (740, 530), (775, 528), (820, 512), (880, 490), (940, 470), (975, 452), (984, 430), (975, 395), (950, 355), (915, 315), (870, 280),
     (815, 250), (760, 232), (710, 224), (695, 226)],
    [(245, 562), (285, 565), (340, 585), (400, 605), (450, 622), (485, 640), (502, 665), (505, 700), (490, 740), (455, 795), (415, 850), (390, 890), (365, 907), (335, 900), (300, 865), (265, 810), (240, 750),
     (228, 690), (226, 620), (232, 580)],
    [(1018, 556), (980, 560), (920, 580), (860, 600), (800, 625), (770, 645), (757, 675), (758, 705), (775, 745), (810, 800), (850, 860), (875, 897), (900, 908), (925, 900), (965, 855), (1000, 795), (1022, 735),
     (1033, 670), (1033, 600), (1030, 565)],
    [(600, 772), (650, 772), (690, 775), (715, 800), (755, 855), (795, 910), (818, 950), (815, 975), (790, 1000), (740, 1022), (680, 1036), (620, 1040), (560, 1034), (500, 1018), (460, 1000), (443, 975), (446, 945),
     (480, 895), (520, 840), (560, 795), (580, 778)],
]


def zero(px: np.ndarray, part) -> tuple[np.ndarray, dict]:
    size, (hx, hy) = len(px), HUB
    disc = lambda rx, ry: lambda d, k: d.ellipse([(hx - rx) * k, (hy - ry) * k, (hx + rx) * k, (hy + ry) * k], fill=255)
    plate = drawn(size, disc(*PLATE))
    def wheel(d, k):
        disc(*RIM)(d, k)
        for w in WINDOWS:
            d.polygon([((x / 2 + 310) * k, (y / 2 + 295) * k) for x, y in w], fill=0)
    turns = drawn(size, wheel, 0.9)
    # the plate without its wheel: the colour it has between the spokes, with the grain of the ring round it
    iron, rng = px.copy(), np.random.default_rng(3)
    seen = np.concatenate([px[y - 25:y + 25, x - 25:x + 25].reshape(-1, 3) for x, y in ((535, 495), (720, 495), (505, 655), (745, 655), (626, 755))]).mean(0)
    grain = np.asarray(Image.fromarray(rng.normal(128, 40, (size, size)).clip(0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(1.1))).astype("float32") - 128
    ys, xs = np.mgrid[0:size, 0:size]
    far = np.hypot((xs - hx) / RIM[0], (ys - hy) / RIM[1])
    under = seen * (0.80 + 0.20 * np.clip(1 - far, 0, 1))[..., None] + grain[..., None] * 0.7
    k = drawn(size, disc(RIM[0] + 5, RIM[1] + 9), 4)[..., None]
    iron = iron * (1 - k) + under * k
    for y0, y1 in ((326, 350), (870, 892)):  # two halves of a screw the painter left beside the seam
        iron[y0:y1, 624:640] = iron[y0:y1, 604:620]
    box = [round(n) for n in (hx - PLATE[0] - 2, hy - PLATE[1] - 2, hx + PLATE[0] + 2, hy + PLATE[1] + 2)]
    save(iron, plate, box, "zero-plate")
    rim = [round(n) for n in (hx - RIM[0] - 2, hy - RIM[1] - 2, hx + RIM[0] + 2, hy + RIM[1] + 2)]
    save(px, turns, rim, "zero-wheel")
    # the concrete and the seam under it, mirrored down from above it and up from below
    clean, top, low = px.copy(), (72, 282), (958, 1180)
    fold = lambda y, a, b: a + abs((y - a) % (2 * (b - a)) - (b - a))
    for y in range(top[1], low[0]):
        m = np.clip((y - 520) / 160, 0, 1)
        clean[y, 270:990] = px[fold(y, *top), 270:990] * (1 - m) + px[fold(y, *low), 270:990] * m
    out = drawn(size, disc(PLATE[0] + 34, PLATE[1] + 34), 11)[..., None]
    return px * (1 - out) + clean * out, {"plate": part(box[0], box[2]) + part(box[1], box[3]), "wheel": part(rim[0], rim[2]) + part(rim[1], rim[3])}


ROW = 85.9  # px from one row of drawers to the next


def labyrinth(px: np.ndarray, part) -> tuple[np.ndarray, dict]:
    size = len(px)
    red = np.clip((px[..., 0] - np.maximum(px[..., 1], px[..., 2] - 12) - 26) / 22, 0, 1)
    band = drawn(size, lambda d, k: d.polygon([(x * k, y * k) for x, y in ((204, 585), (330, 588), (480, 612), (612, 634), (644, 634), (760, 610), (920, 586), (1054, 584), (1054, 612), (960, 640), (840, 660), (700, 668),
                                                                          (650, 662), (650, 700), (612, 700), (612, 662), (560, 668), (440, 658), (330, 636), (250, 618), (204, 610))], fill=255), 0.5)
    cloth = np.asarray(Image.fromarray((red * band * 255).astype("uint8")).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MedianFilter(5))).astype("float32") / 255
    knot = drawn(size, lambda d, k: d.rectangle((613 * k, 630 * k, 641 * k, 702 * k), fill=255), 0.6)
    lead = drawn(size, lambda d, k: d.ellipse((586 * k, 683 * k, 670 * k, 766 * k), fill=255))
    seal = np.maximum(cloth * knot, lead)
    boxes = {"left": (200, 584, 616, 672), "right": (640, 582, 1056, 672), "seal": (584, 632, 672, 768)}
    save(px, cloth * (1 - knot), boxes["left"], "labyrinth-left")
    save(px, cloth * (1 - knot), boxes["right"], "labyrinth-right")
    save(px, seal, boxes["seal"], "labyrinth-seal")
    clean, ys = px.copy(), np.arange(size)
    up = lambda n: px[np.clip((ys - n * ROW).round().astype(int), 0, size - 1)]
    wide = lambda m, by: np.asarray(Image.fromarray((m * 255).astype("uint8")).filter(ImageFilter.MaxFilter(by)).filter(ImageFilter.GaussianBlur(2))).astype("float32")[..., None] / 255
    hangs = np.maximum(np.maximum(wide(cloth, 15), wide(np.roll(cloth, 10, 0), 13)), wide(np.roll(cloth, 20, 0), 15))  # and its shadow
    hangs[:, :205] = hangs[:, 1053:] = 0
    clean = clean * (1 - hangs) + up(1) * hangs
    round_ = wide(np.maximum(lead, np.roll(lead, 10, 0)), 19)
    clean = clean * (1 - round_) + up(2) * round_
    return clean, {k: part(b[0], b[2]) + part(b[1], b[3]) for k, b in boxes.items()}


GRID = (14.5, 14.8)  # px from one wire of the window to the next, down and across
TUFT = 192  # px from one row of buttons to the next but one
BAND = [(285, 485), (330, 450), (380, 430), (430, 419), (560, 415), (700, 419), (850, 421), (1000, 419), (1150, 411), (1300, 405), (1379, 405), (1391, 450), (1401, 520), (1406, 590), (1396, 660), (1386, 720),
        (1365, 749), (1320, 739), (1240, 726), (1150, 729), (1050, 741), (950, 753), (850, 751), (740, 743), (650, 729), (560, 713), (480, 701), (420, 683), (370, 651), (330, 616), (300, 576), (290, 600),
        (298, 700), (300, 800), (302, 900), (313, 965), (260, 1012), (200, 1052), (160, 1077), (159, 960), (165, 876), (130, 891), (80, 894), (64, 891), (84, 800), (104, 720), (139, 640), (170, 580), (150, 545),
        (136, 500), (134, 465), (150, 438), (205, 423), (260, 431), (288, 458)]  # its outline, in thirds of a pixel from (20, 110)
BAND_R = [(312, 498), (350, 480), (400, 465), (470, 457), (560, 454), (700, 449), (850, 441), (1000, 431), (1150, 418), (1300, 404), (1371, 401), (1385, 440), (1389, 500), (1401, 575), (1393, 660), (1383, 735),
          (1368, 751), (1270, 743), (1150, 751), (1050, 758), (950, 761), (850, 758), (760, 749), (650, 731), (560, 715), (480, 701), (425, 687), (370, 651), (330, 607), (312, 579), (303, 600), (315, 690), (321, 800),
          (325, 900), (330, 968), (290, 1001), (240, 1023), (203, 1046), (194, 1040), (199, 960), (202, 898), (170, 881), (119, 863), (115, 800), (119, 720), (134, 640), (164, 580), (194, 548), (169, 520), (151, 490),
          (145, 455), (165, 431), (205, 429), (245, 429), (280, 454), (301, 480)]
# where the window is, how far to the outside of its ring, the last wire over the linen and the first one under it
WINDOW, WINDOW_R = ((316.0, 300.0), (157.0, 167.5), (244.3, 368.7)), ((318.3, 302.5), (155.0, 166.5), (246.0, 371.0))


def unbound(px: np.ndarray, name: str, band: list, window: tuple) -> np.ndarray:
    """The left leaf of the theater without the linen before its window: the ring is the same all round, so what is hidden of it is taken from a quarter further on."""
    size, ((wx, wy), (rx, ry), (top, low)), wires = len(px), window, 9  # so many cells of the window are hidden
    ys, xs = np.mgrid[0:size, 0:size].astype("float32")
    shape = [((x / 3 + 20), (y / 3 + 110)) for x, y in band]
    linen = drawn(size, lambda d, k: d.polygon([(x * k, y * k) for x, y in shape], fill=255), 0.7)
    near = np.asarray(Image.fromarray((linen * 255).astype("uint8")).filter(ImageFilter.MaxFilter(25))) > 0
    threads = near & (xs < 150) & (ys > 390) & (px.min(-1) > 105)
    linen = np.maximum(linen, threads.astype("float32"))
    save(px, linen, (38, 246, 494, 490), name)
    under = np.asarray(Image.fromarray((np.maximum(linen, np.roll(linen, 9, 0)) * 255).astype("uint8")).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(2))).astype("float32")[..., None] / 255
    at = lambda y, x: px[y.round().clip(0, size - 1).astype(int), x.round().clip(0, size - 1).astype(int)]
    u, v = (xs - wx) / rx, (ys - wy) / ry
    far = np.hypot(u, v)
    turned = at(wy - np.sign(xs - wx) * u * ry, wx + np.sign(xs - wx) * v * rx)  # a quarter round, from above on the left and from below on the right
    cell = (ys - top) / ((low - top) / wires)
    row = np.where(cell < wires / 2, top - (5 - cell) * GRID[0], low + (cell - wires + 4) * GRID[0])
    bright = np.array([px[y, int(wx) - 52:int(wx) + 52].mean(0) for y in range(size)])
    slow = np.stack([np.convolve(np.pad(bright[:, c], 15, "edge"), np.ones(29) / 29, "valid")[1:size + 1] for c in range(3)], -1)  # two wires long
    over, below = slow[int(top) - 22], slow[int(low) + 26]
    share = ((ys - top) / (low - top)).clip(0, 1)[..., None]
    off = xs - wx
    column = xs - np.sign(off) * np.ceil((np.abs(off) - 52).clip(0) / GRID[1]) * GRID[1]
    glass = at(row, column) - slow[row.round().clip(0, size - 1).astype(int)] + over * (1 - share) + below * share  # lit as evenly as if nothing had thrown a shadow on it
    k = lambda a, b: np.clip((far - a) / (b - a), 0, 1)[..., None]
    clean = glass * (1 - k(0.79, 0.81)) + turned * k(0.79, 0.81)
    leather = np.where((xs < 150)[..., None], at(ys + 2 * TUFT, xs), at(ys + TUFT, xs))
    clean = clean * (1 - k(1.03, 1.06)) + leather * k(1.03, 1.06)
    return px * (1 - under) + clean * under


def theater(px: np.ndarray, part) -> tuple[np.ndarray, dict]:
    left, right = unbound(px, "theater-left", BAND, WINDOW), unbound(px[:, ::-1], "theater-right-turned", BAND_R, WINDOW_R)[:, ::-1]
    Image.open(OUT / "theater-right-turned.webp").transpose(Image.FLIP_LEFT_RIGHT).save(OUT / "theater-right.webp", quality=84, method=6)
    (OUT / "theater-right-turned.webp").unlink()
    half = len(px) // 2
    return np.concatenate([left[:, :half], right[:, half:]], 1), {"left": part(38, 494) + part(246, 490), "right": part(1254 - 494, 1254 - 38) + part(246, 490)}


def lattice(px: np.ndarray, part) -> tuple[np.ndarray, dict]:
    """The bars alone: between them is plaster, which is blue, and the bars are not."""
    size, blue = len(px), px[..., 2] - px[..., 0]
    bars = np.clip((20 - blue) / 12, 0, 1) * np.clip((px.mean(-1) - 62) / 40, 0, 1)
    box, knob = (576, 605, 680, 636), (657, 620)
    bar = drawn(size, lambda d, k: d.rounded_rectangle((578 * k, 607 * k, 676 * k, 633 * k), radius=3 * k, fill=255))
    save(px, bar, box, "lattice-latch")
    clean = px.copy()
    for y in range(603, 645):  # the uprights under it, and the two plates it lay on
        m = (y - 603) / 42
        clean[y, 594:660] = px[588 - (y - 603) % 20, 594:660] * (1 - m) + px[658 + (y - 603) % 20, 594:660] * m
        for a, b in ((574, 594), (660, 682)):
            if 606 <= y < 635:
                clean[y, a:b] = px[592:594, a:b].mean(0)
    bars = np.clip((20 - (clean[..., 2] - clean[..., 0])) / 12, 0, 1) * np.clip((clean.mean(-1) - 62) / 40, 0, 1)
    bars = np.asarray(Image.fromarray((bars * 255).astype("uint8")).filter(ImageFilter.MedianFilter(3))).astype("float32") / 255
    grey = clean.mean(-1, keepdims=True) * np.array([1.0, 1.0, 0.985], "float32")
    k = bars[..., None]
    return np.concatenate([clean * k + grey * (1 - k), k * 255], -1), {"latch": part(box[0], box[2]) + part(box[1], box[3]), "knob": part(*knob)}


def straight(px: np.ndarray, y0: int, y1: int, x0: int, x1: int, grain: float, away: int = 1) -> np.ndarray:
    """``px`` with rows ``y0`` to ``y1`` filled from the two that lie ``away`` outside them: planks, lacquer and rails run straight down."""
    out, rng = px.copy(), np.random.default_rng(11)
    over, under = px[y0 - away - 5:y0 - away, x0:x1].mean(0), px[y1 + away:y1 + away + 5, x0:x1].mean(0)
    k = ((np.arange(y0, y1) - y0 + 0.5) / (y1 - y0))[:, None, None]
    out[y0:y1, x0:x1] = over * (1 - k) + under * k + rng.normal(0, grain, (y1 - y0, x1 - x0, 1))
    return out


BEAMS = [(117, 216), (536, 637), (953, 1051)]  # how high the three beams lie; from 10 to 1244 across


def lastdoor(px: np.ndarray, part) -> tuple[np.ndarray, dict]:
    """Three beams that can be drawn out sideways under their straps, and the planks behind them."""
    size, told, clean = len(px), [], px.copy()
    left = [(66, -25), (64, -12), (63, 98), (66, 109), (114, 109), (108, 98), (102, 90), (101, 3), (107, -11), (114, -19)]  # a strap over its beam, down from where the beam begins
    for i, (y0, y1) in enumerate(BEAMS):
        straps = drawn(size, lambda d, k: [d.polygon([((1257 - x if turned else x) * k, (y + y0) * k) for x, y in left], fill=255) for turned in (False, True)])
        beam = px.copy()
        for a, b in ((58, 106), (1150, 1200)):  # and under its straps it goes on
            beam[y0 - 2:y1 + 2, a:b] = px[y0 - 2:y1 + 2, b + 2:2 * b - a + 2][:, ::-1] if a < 600 else px[y0 - 2:y1 + 2, 2 * a - b - 2:a - 2][:, ::-1]
        save(beam, drawn(size, lambda d, k: d.rounded_rectangle((10 * k, y0 * k, 1244 * k, (y1 - 1) * k), radius=5 * k, fill=255)), (8, y0 - 2, 1246, y1 + 2), f"lastdoor-beam-{i}")
        bare = straight(clean, y0 - 17, y1 + 46, 0, size, 2.5, 3)  # and its shadow
        keep = drawn(size, lambda d, k: [d.rectangle([(1257 - x1 if turned else x0) * k, (y0 - 80) * k, (1257 - x0 if turned else x1) * k, (y1 + 72) * k], fill=255) for turned, x0, x1 in ((False, 66, 114), (True, 66, 114))])[..., None]
        keep = np.maximum(keep * ((np.arange(size) < y0 - 10) | (np.arange(size) > y1 + 7))[:, None, None], straps[..., None])
        clean = np.where((np.arange(size) > y0 - 18)[:, None, None] & (np.arange(size) < y1 + 46)[:, None, None], bare * (1 - keep) + px * keep, clean)
        save(px, straps, (60, y0 - 26, 118, y1 + 14), f"lastdoor-strap-{i}-left")
        save(px, straps, (1139, y0 - 26, 1197, y1 + 14), f"lastdoor-strap-{i}-right")
        told.append({"beam": part(8, 1246) + part(y0 - 2, y1 + 2), "left": part(60, 118) + part(y0 - 26, y1 + 14), "right": part(1139, 1197) + part(y0 - 26, y1 + 14)})
    return clean, told


GEARS = {"great": (626.7, 446.7, 160.5), "top": (627.8, 218.9, 76.5), "left": (445.0, 566.7, 67.5), "right": (809.4, 567.8, 67.5)}


def vault(px: np.ndarray, part) -> tuple[np.ndarray, dict]:
    size, (cx, cy), (rx, ry) = len(px), (624.9, 430.2), (330.5, 339.5)
    save(px, drawn(size, lambda d, k: d.ellipse([(cx - rx) * k, (cy - ry) * k, (cx + rx) * k, (cy + ry) * k], fill=255)), (292, 88, 958, 772), "vault-window")
    told = {"window": part(292, 958) + part(88, 772)}
    for name, (x, y, r) in GEARS.items():
        box = [round(n) for n in (x - r - 1, y - r - 1, x + r + 1, y + r + 1)]
        save(px, drawn(size, lambda d, k: d.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=255), 1.2), box, f"vault-gear-{name}")
        told[name] = part(box[0], box[2]) + part(box[1], box[3])
    bare = px.copy()
    bare[84:788, 270:984] = px[788:796, 270:984].mean(0)[None]  # as it is under the window: over it the lacquer mirrors a light
    soft = np.asarray(Image.fromarray(bare.clip(0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(7))).astype("float32") + np.random.default_rng(5).normal(0, 2, (size, size, 1))
    soft[:, 612:642] = bare[:, 612:642]  # but for the seam
    m = drawn(size, lambda d, k: d.ellipse([(cx - rx - 13) * k, (cy - ry - 6) * k, (cx + rx + 13) * k, (cy + ry + 14) * k], fill=255), 5)[..., None]
    return px * (1 - m) + soft * m, told


def rook(px: np.ndarray, part) -> tuple[np.ndarray, dict]:
    """The lid of the slit, and the slit behind it."""
    size, (x0, y0, x1, y1) = len(px), (107, 347, 1148, 491)
    lid = px.copy()
    lid[y0:y0 + 13] = px[y0 + 13:y0 + 26][::-1]  # but for the knuckles of its hinges
    save(lid, None, (x0, y0, x1, y1), "rook-lid")
    clean, ys, xs = px.copy(), *np.mgrid[0:size, 0:size]
    clean[y0:y1 + 14, x0:x1] = px[y0:y1 + 14, x0:x1] * 0.62  # its iron rim, in its own shadow
    slit = drawn(size, lambda d, k: d.rounded_rectangle(((x0 + 26) * k, (y0 + 22) * k, (x1 - 26) * k, (y1 - 20) * k), radius=5 * k, fill=255), 1)[..., None]
    deep = np.stack([9 + 16 * np.clip((ys - y0 - 60) / 90, 0, 1)] * 3, -1) * np.array([0.9, 1.0, 1.1])
    clean = clean * (1 - slit) + deep * slit
    clean[y0 - 26:y1 + 12, 624:630] *= 0.25  # the seam goes through it
    return clean.astype("float32"), {"lid": part(x0, x1) + part(y0, y1), "slit": part(x0 + 26, x1 - 26) + part(y0 + 22, y1 - 20)}


HORNS = ((314, 313), (940, 313), 214)


def siren(px: np.ndarray, part) -> tuple[np.ndarray, dict]:
    told, (*horns, r), clean = {}, HORNS, px.copy()
    for name, (x, y) in zip(("left", "right"), horns):
        save(px, drawn(len(px), lambda d, k: d.ellipse([(x - r) * k, (y - r - 3) * k, (x + r) * k, (y + r + 3) * k], fill=255)), (x - r - 1, y - r - 4, x + r + 1, y + r + 4), f"siren-{name}")
        told[name] = part(x - r - 1, x + r + 1) + part(y - r - 4, y + r + 4)
        # the sheet iron behind it, as it is lower down; where the pipe runs there, as it is beside it
        bare, a, b = px.copy(), x - 78, x + 78
        low = px[y - r - 14 + 470:y + r + 26 + 470].copy()
        low[:, a:x], low[:, x:b] = low[:, a - (x - a):a][:, ::-1], low[:, b:b + (b - x)][:, ::-1]
        bare[y - r - 14:y + r + 26] = low
        m = drawn(len(px), lambda d, k: d.ellipse([(x - r - 13) * k, (y - r - 11) * k, (x + r + 13) * k, (y + r + 20) * k], fill=255), 3)[..., None]
        m[y + r + 2:, x - 78:x + 78] = 0
        clean = clean * (1 - m) + bare * m
    return clean, told


def guillotine(px: np.ndarray, part) -> tuple[np.ndarray, dict]:
    """The blade with its back, and the paper as it lay under it."""
    blade = drawn(len(px), lambda d, k: (d.rounded_rectangle((3 * k, 3 * k, 1251 * k, 87 * k), radius=8 * k, fill=255),
                                         d.polygon([(x * k, y * k) for x, y in ((12, 80), (1242, 80), (1238, 130), (1213, 290), (900, 270), (420, 243), (42, 217), (24, 209), (20, 200))], fill=255)))
    save(px, blade, (0, 0, 1254, 294), "guillotine-blade")
    clean = px.copy()
    clean[:312] = px[312:624][::-1]
    return clean, {"blade": part(0, 1254) + part(0, 294)}


# where the pictures of the monitors are, across and down
SCREENS = ((42, 289), (345, 595), (663, 911), (962, 1216)), ((45, 253), (353, 553), (657, 858), (959, 1163))
# the shields of the team: where one column and one row ends and the next begins
SHIELDS = ((0, 323, 627, 938, 1254), (0, 615, 1254))
# the openings of the doors in the door, from the largest to the smallest
DOORS = [(204, 150, 1051, 1122), (343, 281, 912, 968), (439, 381, 815, 862), (517, 465, 737, 770), (573, 527, 682, 702)]


# for the house, where a door is a slab: how bright the corridor shows it (`--lit`), and where the part that tells it from the others begins, in hundredths of its height
SMALL = {"night-desk": (1.45, 41), "front-desk": (1.02, 17), "low-alarm": (1.45, 1), "zero": (1.0, 32), "labyrinth": (1.12, 38), "hallway": (1.25, 33), "lattice": (1.02, 33), "team": (1.5, 3),
         "theater": (1.15, 9), "lastdoor": (0.98, 31), "vault": (1.3, 18), "choir": (1.18, 27), "rook": (1.18, 21), "siren": (1.08, 8), "guillotine": (0.98, 0)}


def small(find) -> list[str]:
    """All of them as they hang there shut, everything in its place, in two sheets: bands for the shafts of a desk, one under the other, and tall ones for a phone, side by side."""
    names, sharp = list(SMALL), ImageFilter.UnsharpMask(0.8, 70, 2)
    bands, talls = Image.new("RGB", (250, 80 * len(names))), Image.new("RGB", (74 * len(names), 120))
    for i, name in enumerate(names):
        img, (lit, top) = Image.open(find(name)).convert("RGB"), SMALL[name]
        n = img.width
        img = Image.fromarray((np.asarray(img).astype("float32") * lit).clip(0, 255).astype("uint8"))
        bands.paste(img.crop((0, round(n * top / 100), n, round(n * top / 100) + round(n * 0.32))).resize((250, 80), Image.LANCZOS).filter(sharp), (0, 80 * i))
        talls.paste(img.crop((round(n * 0.19), 0, round(n * 0.81), n)).resize((74, 120), Image.LANCZOS).filter(sharp), (74 * i, 0))
    bands.save(OUT / "house.webp", quality=68, method=6)
    talls.save(OUT / "house-tall.webp", quality=68, method=6)
    return names


LATER = ("zero", "labyrinth", "hallway", "lattice", "team", "theater", "lastdoor", "vault", "choir", "rook", "siren", "guillotine")


def main(folders: list[Path]) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    told: dict = json.loads((OUT / "fronts.json").read_text()) if (OUT / "fronts.json").exists() else {}
    find = lambda name: next((f / f"{name}.webp" for f in folders if (f / f"{name}.webp").exists()), None)
    there = [n for n in SMALL if find(n)]  # the others stay as they are
    if len(there) == len(SMALL):
        told["house"] = small(find)
    for name in there:
        if name in LATER:
            continue
        img = Image.open(find(name)).convert("RGB")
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
    for name in there:
        if name not in LATER:
            continue
        px = np.asarray(Image.open(find(name)).convert("RGB")).astype("float32")
        part = lambda *n: [round(100 * x / len(px), 2) for x in n]
        if name == "hallway":
            clean, told[name] = px, [part(x0, x1, y0, y1) for x0, y0, x1, y1 in DOORS]
        elif name == "team":
            clean, told[name] = px, {"across": part(*SHIELDS[0]), "down": part(*SHIELDS[1])}
        elif name == "choir":
            clean, told[name] = px, {"across": [part(*a) for a in SCREENS[0]], "down": [part(*b) for b in SCREENS[1]]}
        else:
            clean, told[name] = globals()[name](px, part)
        Image.fromarray(clean.clip(0, 255).astype("uint8")).resize((WIDE, WIDE), Image.LANCZOS).save(OUT / f"{name}.webp", quality=74, alpha_quality=45, method=6)
    (OUT / "fronts.json").write_text(json.dumps(told, indent=1) + "\n")


if __name__ == "__main__":
    main([Path(a).expanduser() for a in sys.argv[1:]])
