"""Cut the heeler's idle painting into a body and four legs that can gallop (client/rail/gallop.ts moves them, runner.ts
draws them), and the pale rim that lies under each piece. The near legs come away with their shoulder and haunch, whose
upper edge fades into the same fur on the body beneath; the far legs go on up behind the body, so no gap shows as they
reach. Where a leg crossed the body, its ink is taken out of the body and the body's own underside is drawn closed."""
from pathlib import Path
import json
import numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter, label
from PIL import Image, ImageDraw

GAME = Path(__file__).resolve().parents[1]
ART = GAME.parents[2] / "art-runs/yard-last-train/final/night-line"
OUT = ART / "gear"
SS = 4
RIM = 5.4  # as art/horses.py has it
INK = 6.2  # how thick the painter's line is

# The body's underside, along the middle of its ink: the chest, then the belly as painted; and what a near leg hid.
CHEST = [(342, 384), (346, 393), (351, 402), (355, 416), (359, 432), (367, 445), (376, 455), (386, 467), (398, 486), (412, 499), (432, 511), (460, 523), (490, 531), (518, 534.5), (541, 534)]
UNDER_FORE = [(533, 534), (560, 535), (590, 535), (626, 533)]
BELLY = [(618, 533), (660, 532), (700, 522), (730, 509), (760, 492), (790, 482), (808, 484), (824, 490)]
RUMP = [(798, 482), (812, 486), (830, 491), (854, 495), (885, 490), (918, 470), (940, 438), (950, 404), (950, 392)]
# A near leg's ink on the body.
LINES = [
    [(541, 540), (537, 524), (529, 506), (531, 488), (536, 480)],
    [(618, 536), (632, 512), (660, 485), (675, 460), (682, 436), (681, 415), (674, 392)],
    [(800, 467), (812, 477), (824, 490)],
]
NEAR = {
    "nearFore": dict(edge=[(566, 420), (556, 446), (549, 468), (537, 481), (530, 488), (526, 498), (526, 508), (533, 524), (527, 546), (505, 556), (476, 578), (474, 600), (500, 614), (560, 616), (596, 606), (611, 580), (617, 548), (620, 531), (630, 515), (650, 495), (666, 484), (679, 463), (686, 437), (686, 412), (677, 386), (650, 366), (612, 368), (584, 390)], fades=(376, 432)),
    "nearHind": dict(edge=[(880, 332), (846, 352), (822, 385), (814, 420), (814, 452), (814, 470), (826, 497), (850, 514), (880, 524), (914, 524), (938, 536), (946, 550), (924, 568), (922, 590), (944, 604), (1000, 604), (1030, 584), (1036, 530), (1010, 490), (990, 460), (964, 446), (962, 404), (950, 366), (928, 340), (904, 330)], fades=(344, 408)),
}
# A far leg: what is seen of it, then its root behind the body: two lines of ink and the fur between them.
FAR = {
    "farFore": dict(edge=[(361, 455), (336, 468), (312, 505), (286, 530), (284, 562), (310, 582), (350, 576), (384, 550), (392, 528), (424, 519), (423, 512), (402, 495), (377, 468)], lines=([(371, 454), (398, 425), (440, 392)], [(424, 512), (460, 492), (486, 452)]), root=[(371, 454), (398, 425), (440, 392), (486, 452), (460, 492), (424, 512), (394, 504), (366, 474)], fur=(392, 492)),
    "farHind": dict(edge=[(727, 515), (732, 528), (720, 544), (690, 552), (672, 574), (674, 592), (700, 602), (770, 598), (792, 570), (816, 546), (816, 520), (828, 497), (824, 495.5), (808, 489), (790, 487.5), (762, 497), (733, 514)], lines=([(732, 517), (730, 508), (728, 470), (742, 420)], [(817, 496), (838, 466), (846, 420)]), root=[(733, 512), (728, 470), (742, 420), (846, 420), (838, 466), (817, 496), (790, 497), (760, 506)], fur=(775, 508)),
}


def curve(points, closed=False, n=10):
    p = [np.array(q, float) for q in points]
    m = len(p)
    at = (lambda i: p[i % m]) if closed else (lambda i: p[min(max(i, 0), m - 1)])
    out = []
    for i in range(m if closed else m - 1):
        a, b, c, d = at(i - 1), at(i), at(i + 1), at(i + 2)
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(tuple(.5 * (2*b + (c-a)*t + (2*a-5*b+4*c-d)*t*t + (3*b-a-3*c+d)*t**3)))
    return out if closed else out + [tuple(p[-1])]


im = np.asarray(Image.open(ART / "char.heeler.idle.webp").convert("RGBA")).astype(float) / 255
H, W = im.shape[:2]


def drawn(paint):
    m = Image.new("L", (W * SS, H * SS), 0)
    paint(ImageDraw.Draw(m))
    return np.asarray(m.resize((W, H), Image.BOX)).astype(float) / 255


def area(points, closed=True):
    return drawn(lambda d: d.polygon([(x * SS, y * SS) for x, y in (curve(points, True) if closed else points)], fill=255))


def stroke(points, wide=INK):
    def paint(d):
        for x, y in curve(points, n=60):
            r = wide / 2
            d.ellipse([(x - r) * SS, (y - r) * SS, (x + r) * SS, (y + r) * SS], fill=255)
    return drawn(paint)


ink = np.median(im[(im[..., 3] > .9) & (im[..., :3].mean(2) < .16)][:, :3], axis=0)


def over(piece, mask, colour):
    a = piece[..., 3] * (1 - mask) + mask
    rgb = (piece[..., :3] * (piece[..., 3] * (1 - mask))[..., None] + np.asarray(colour) * mask[..., None]) / np.maximum(a, 1e-6)[..., None]
    return np.dstack([rgb, a])


def masked(mask):
    out = im.copy()
    out[..., 3] *= mask
    return out


def filled(piece, hole):
    """The paint round `hole` carried on into it, softly."""
    bad = hole > .02
    paint = ~bad & (piece[..., :3].mean(2) > .27) & (piece[..., 3] > .95)
    _, (iy, ix) = distance_transform_edt(~paint, return_indices=True)
    near = piece[iy, ix, :3]
    soft = np.dstack([gaussian_filter(near[..., c], 2.2) for c in range(3)])
    out = piece.copy()
    out[bad, :3] = soft[bad]
    return out


def body():
    under = curve(CHEST[:-1]) + curve(UNDER_FORE)[3:-3] + curve(BELLY)[2:-3] + curve(RUMP)[3:]
    # All above the line, and half the ink's width beyond it.
    whole = area([(-20, -20), (W + 20, -20), (W + 20, 392), (950, 392)] + under[::-1] + [(326, 384), (326, 480), (-20, 480)], closed=False)
    edge = np.maximum(whole, stroke(under, INK + .6))
    out = im.copy()
    for line in LINES:
        out = filled(out, stroke(line, 15))
    out[..., 3] *= edge
    for line in (UNDER_FORE, RUMP):
        out = over(out, stroke(line), ink)
    return out


def near(edge, fades):
    top, foot = fades
    y = np.arange(H, dtype=float)[:, None]
    t = np.clip((y - top) / (foot - top), 0, 1)
    return masked(area(edge) * (t * t * (3 - 2 * t)))


def far(edge, lines, root, fur):
    out = masked(area(edge))
    x, y = fur
    colour = np.median(im[y - 4:y + 5, x - 4:x + 5, :3].reshape(-1, 3), axis=0)
    behind = np.zeros_like(im)
    behind = over(behind, area(root, closed=False), colour)
    for line in lines:
        behind = over(behind, stroke(line), ink)
    a = out[..., 3] + behind[..., 3] * (1 - out[..., 3])
    rgb = (out[..., :3] * out[..., 3:] + behind[..., :3] * (behind[..., 3] * (1 - out[..., 3]))[..., None]) / np.maximum(a, 1e-6)[..., None]
    return np.dstack([rgb, a])


def alone(piece):
    """No crumbs: what hangs on the largest part only."""
    parts, n = label(piece[..., 3] > .1, structure=np.ones((3, 3)))
    size = np.bincount(parts.ravel())
    size[0] = 0
    keep = distance_transform_edt(parts != size.argmax()) < 2
    out = piece.copy()
    out[..., 3] *= keep
    return out


pieces = {"body": body(), **{k: near(**v) for k, v in NEAR.items()}, **{k: far(**v) for k, v in FAR.items()}}
pieces = {k: alone(v) for k, v in pieces.items()}
pad = int(np.ceil(RIM)) + 3
cuts, laid = {}, []
x = y = tall = 2
wide = 0
for name, piece in pieces.items():
    ys, xs = np.where(piece[..., 3] > .01)
    l, t, r, b = xs.min() - pad, ys.min() - pad, xs.max() + 1 + pad, ys.max() + 1 + pad
    big = np.pad(piece, ((pad, pad), (pad, pad), (0, 0)))[t + pad:b + pad, l + pad:r + pad]
    ring = np.clip(RIM + .5 - distance_transform_edt(big[..., 3] < .5), 0, 1)
    rim = np.dstack([np.ones_like(ring)] * 3 + [ring])
    # Under see-through pixels lies the paint beside them, so a smaller copy has no dark edge.
    _, (iy, ix) = distance_transform_edt(big[..., 3] < .02, return_indices=True)
    big = np.dstack([big[iy, ix, :3], big[..., 3]])
    row = {}
    for kind, px in (("paint", big), ("rim", rim)):
        h, w = px.shape[:2]
        if x + w > 2040:
            x, y = 2, y + tall + 4
            tall = 0
        laid.append((px, x, y))
        row[kind] = [x, y, w, h, int(l), int(t)]
        x, tall, wide = x + w + 4, max(tall, h), max(wide, x + w + 2)
    cuts[name] = row
sheet = np.zeros((y + tall + 2, wide, 4))
for px, x, y in laid:
    sheet[y:y + px.shape[0], x:x + px.shape[1]] = px
OUT.mkdir(exist_ok=True)
Image.fromarray((sheet * 255 + .5).astype(np.uint8), "RGBA").save(OUT / "run-heeler.webp", quality=90, method=6, exact=True)
(GAME / "client/rail/runner-cuts.json").write_text(json.dumps({"heeler": {"of": [W, H], "cuts": cuts}}, indent=1) + "\n")
print(sheet.shape, (OUT / "run-heeler.webp").stat().st_size)
