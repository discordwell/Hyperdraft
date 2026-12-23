"""Cut a painted foe into a body and four legs that can gallop, and the pale rim that lies under each piece: the heeler
(client/rail/gallop.ts moves him) and the Outrider (client/rail/horse.ts). Every line is where the painter put it. The near
legs come away with their shoulder and haunch, whose upper edge fades into the same fur on the body beneath; the far legs
go on up behind the body, so no gap shows as they reach. Where a leg crossed the body, its ink is taken out of the body
and the body's own underside is drawn closed.

    python art/runners.py        writes gear/run-<id>.webp and client/rail/runner-cuts.json
"""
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
FAR_OFF = 3000  # past any painting's edge

# In the px of each painting. `under`: the body's underside where its legs come off, along the middle of its ink, each a run
# of curves; `gone`: what lies beyond it, from one end of that round to the other. `closed`: the part of it that a near leg
# hid, whose ink is new. `rubbed`: a leg's ink on the body. `front`: what a near leg passes behind.
FIGURES = {
    "heeler": {
        "under": [([(342, 384), (346, 393), (351, 402), (355, 416), (359, 432), (367, 445), (376, 455), (386, 467), (398, 486), (412, 499), (432, 511), (460, 523), (490, 531), (518, 534.5), (541, 534)], 0, -1), ([(533, 534), (560, 535), (590, 535), (626, 533)], 3, -3), ([(618, 533), (660, 532), (700, 522), (730, 509), (760, 492), (790, 482), (808, 484), (824, 490)], 2, -3), ([(798, 482), (812, 486), (830, 491), (854, 495), (885, 490), (918, 470), (940, 438), (950, 404), (950, 392)], 3, None)],
        "gone": [(FAR_OFF, 392), (FAR_OFF, FAR_OFF), (-20, FAR_OFF), (-20, 480), (326, 480), (326, 384)],
        "closed": [[(533, 534), (560, 535), (590, 535), (626, 533)], [(798, 482), (812, 486), (830, 491), (854, 495), (885, 490), (918, 470), (940, 438), (950, 404), (950, 392)]],
        "rubbed": [
            [(541, 540), (537, 524), (529, 506), (531, 488), (536, 480)],
            [(618, 536), (632, 512), (660, 485), (675, 460), (682, 436), (681, 415), (674, 392)],
            [(800, 467), (812, 477), (824, 490)],
        ],
        "near": {
            "nearFore": {"edge": [(566, 420), (556, 446), (549, 468), (537, 481), (530, 488), (526, 498), (526, 508), (533, 524), (527, 546), (505, 556), (476, 578), (474, 600), (500, 614), (560, 616), (596, 606), (611, 580), (617, 548), (620, 531), (630, 515), (650, 495), (666, 484), (679, 463), (686, 437), (686, 412), (677, 386), (650, 366), (612, 368), (584, 390)], "fades": (376, 432)},
            "nearHind": {"edge": [(880, 332), (846, 352), (822, 385), (814, 420), (814, 452), (814, 470), (826, 497), (850, 514), (880, 524), (914, 524), (938, 536), (946, 550), (924, 568), (922, 590), (944, 604), (1000, 604), (1030, 584), (1036, 530), (1010, 490), (990, 460), (964, 446), (962, 404), (950, 366), (928, 340), (904, 330)], "fades": (344, 408)},
        },
        "far": {
            "farFore": {"edge": [(361, 455), (336, 468), (312, 505), (286, 530), (284, 562), (310, 582), (350, 576), (384, 550), (392, 528), (424, 519), (423, 512), (402, 495), (377, 468)],
                "lines": ([(371, 454), (398, 425), (440, 392)], [(424, 512), (460, 492), (486, 452)]),
                "root": [(371, 454), (398, 425), (440, 392), (486, 452), (460, 492), (424, 512), (394, 504), (366, 474)],
                "fur": (392, 492)},
            "farHind": {"edge": [(727, 515), (732, 528), (720, 544), (690, 552), (672, 574), (674, 592), (700, 602), (770, 598), (792, 570), (816, 546), (816, 520), (828, 497), (824, 495.5), (808, 489), (790, 487.5), (762, 497), (733, 514)],
                "lines": ([(732, 517), (730, 508), (728, 470), (742, 420)], [(817, 496), (838, 466), (846, 420)]),
                "root": [(733, 512), (728, 470), (742, 420), (846, 420), (838, 466), (817, 496), (790, 497), (760, 506)],
                "fur": (775, 508)},
        },
    },
    "outrider": {
        "under": [([(497, 537), (510, 533), (522.5, 547), (528, 560)], 0, None), ([(529, 570), (528, 588), (540, 608), (566, 626), (600, 633.5), (634, 634.5)], 0, None)],
        "gone": [(634, FAR_OFF), (140, FAR_OFF), (140, 640), (300, 590), (355, 553)],
        "behind": {
            "under": [([(960, 604), (985, 598), (1008, 595.5), (1032, 601)], 0, -3), ([(1024, 598), (1045, 606), (1080, 611), (1115, 601), (1143, 576), (1158, 545), (1160, 522), (1156, 510)], 2, None)],
            "gone": [(1168, 510), (1185, 560), (1240, 555), (1540, 650), (1540, FAR_OFF), (958, FAR_OFF)],
        },
        "closed": [[(529, 570), (528, 588), (540, 608), (566, 626), (600, 633.5), (634, 634.5)], [(1024, 598), (1045, 606), (1080, 611), (1115, 601), (1143, 576), (1158, 545), (1160, 522), (1156, 510)]],
        "rubbed": [[(618, 640), (626, 628), (640, 608)], [(520, 590), (540, 581), (560, 577)]],
        "front": [(680, 578), (684, 560), (706, 474), (735, 455), (985, 446), (1003, 452), (1016, 478), (1029, 545), (1030, 572), (1018, 586), (985, 589), (930, 588), (871, 594.5), (876, 612), (886, 640), (896, 632), (924, 630), (922, 668), (892, 676), (890, 694), (768, 704), (766, 684), (778, 640), (780, 600), (782, 594), (700, 589)],
        "near": {
            "nearFore": {"edge": [(560, 516), (538, 545), (531, 566), (522, 584), (480, 601), (460, 609), (440, 614), (406, 618), (388, 634), (340, 664), (306, 677), (284, 694), (254, 710), (222, 745), (232, 758), (288, 757), (306, 738), (316, 722), (338, 716), (362, 696), (402, 677), (434, 672), (458, 658), (520, 653), (575, 647), (603, 648), (617, 641), (624, 630), (634, 600), (640, 560), (626, 514)], "fades": (520, 580)},
            "nearHind": {"edge": [(1050, 470), (1036, 520), (1034, 560), (1034, 604), (1056, 620), (1074, 632), (1092, 639), (1130, 643), (1170, 637), (1202, 625), (1226, 623), (1246, 630), (1272, 637), (1312, 657), (1348, 683), (1368, 693), (1400, 693), (1440, 705), (1460, 712), (1502, 702), (1488, 666), (1458, 646), (1428, 647), (1405, 658), (1385, 641), (1360, 638), (1320, 620), (1278, 592), (1260, 571), (1240, 565), (1213, 575), (1196, 579), (1184, 574), (1173, 558), (1165, 525), (1150, 493), (1130, 472)], "fades": (485, 560)},
        },
        "far": {
            "farFore": {"edge": [(494, 543), (440, 553), (380, 562), (356, 576), (342, 592), (300, 611), (272, 619), (252, 635), (224, 645), (202, 655), (164, 690), (184, 704), (234, 703), (248, 684), (258, 670), (292, 665), (314, 646), (352, 625), (388, 618), (406, 605), (432, 603), (478, 611), (488, 599), (520, 583), (524, 558), (510, 541)],
                "lines": ([(499, 546.5), (540, 535), (600, 530)], [(476, 605), (530, 612), (600, 600)]),
                "root": [(505, 546), (540, 535), (600, 530), (600, 600), (530, 612), (478, 604), (500, 575)],
                "fur": (505, 575)},
            "farHind": {"edge": [(966, 603), (990, 617), (1008, 640), (1034, 656), (1066, 661), (1100, 654), (1130, 651), (1163, 657), (1194, 671), (1220, 678), (1260, 701), (1293, 725), (1310, 733), (1334, 736), (1364, 753), (1382, 758), (1412, 750), (1400, 722), (1372, 699), (1354, 696), (1340, 704), (1324, 687), (1302, 681), (1264, 663), (1240, 642), (1222, 624), (1194, 624), (1186, 633), (1160, 642), (1120, 645.5), (1088, 643), (1056, 628), (1030, 606), (1005, 601), (985, 603)],
                "lines": ([(964, 602), (975, 580), (1000, 555)], [(1190, 629), (1172, 600), (1150, 560)]),
                "root": [(968, 602), (974, 580), (1000, 555), (1150, 560), (1172, 600), (1188, 634), (1160, 646), (1120, 648), (1085, 648), (1040, 630), (1000, 612)],
                "fur": (1030, 622)},
        },
    },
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


def body(fig):
    out = im.copy()
    for line in fig["rubbed"]:
        out = filled(out, stroke(line, 15))
    keep = np.ones((H, W))
    # The Outrider's saddle and boot hang between his two undersides.
    for part in (fig, fig.get("behind")):
        if part is None:
            continue
        under = [p for points, a, b in part["under"] for p in curve(points)[a:b]]
        # Half the ink's width beyond the line stays.
        keep = np.minimum(keep, np.maximum(1 - area(under + part["gone"], closed=False), stroke(under, INK + .6)))
    out[..., 3] *= keep
    for line in fig["closed"]:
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


def cut(name, fig):
    """The sheet of a figure's pieces, and its row of the table."""
    pieces = {"body": body(fig)}
    if "front" in fig:
        pieces["front"] = masked(area(fig["front"], closed=False))
    pieces.update({k: near(**v) for k, v in fig["near"].items()})
    pieces.update({k: far(**v) for k, v in fig["far"].items()})
    pad = int(np.ceil(RIM)) + 3
    cuts, laid = {}, []
    x = y = tall = 2
    wide = 0
    for key, piece in pieces.items():
        piece = alone(piece)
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
            if x + w > 2044:
                x, y = 2, y + tall + 4
                tall = 0
            laid.append((px, x, y))
            row[kind] = [x, y, w, h, int(l), int(t)]
            x, tall, wide = x + w + 4, max(tall, h), max(wide, x + w + 2)
        cuts[key] = row
    sheet = np.zeros((y + tall + 2, wide, 4))
    for px, x, y in laid:
        sheet[y:y + px.shape[0], x:x + px.shape[1]] = px
    OUT.mkdir(exist_ok=True)
    file = OUT / f"run-{name}.webp"
    Image.fromarray((sheet * 255 + .5).astype(np.uint8), "RGBA").save(file, quality=90, method=6, exact=True)
    print(name, sheet.shape[1::-1], file.stat().st_size)
    return {"of": [W, H], "cuts": cuts}


table = {}
for name, fig in FIGURES.items():
    im = np.asarray(Image.open(ART / f"char.{name}.idle.webp").convert("RGBA")).astype(float) / 255
    H, W = im.shape[:2]
    ink = np.median(im[(im[..., 3] > .9) & (im[..., :3].mean(2) < .16)][:, :3], axis=0)
    table[name] = cut(name, fig)
(GAME / "client/rail/runner-cuts.json").write_text(json.dumps(table, indent=1) + "\n")
