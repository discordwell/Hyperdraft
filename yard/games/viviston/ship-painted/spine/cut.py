"""Cuts the living truss into painted units: python cut.py <folder with the key pictures> <out folder> [<folder with the people>]
Each unit is a WebP with alpha, its edge colours carried outward, and a picture of which way its form is turned (<name>.n.webp) where it has to take new light."""
import sys, os, json
import numpy as np, cv2
KEY, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
read = lambda n: cv2.imread(f"{KEY}/{n}.png")[:, :, :3]
glass, hammer, fight, whole = (read(n) for n in ("part-glasshouse", "part-hammer", "fight", "4-open-spine"))
D = 2172 / 2000  # coordinates below marked d(...) were read off a view 2000 wide
d = lambda *p: [(x * D, y * D) for x, y in p]
units = {}

def poly_mask(shape, poly):
    m = np.zeros(shape[:2], np.uint8); cv2.fillPoly(m, [np.round(np.array(poly)).astype(np.int32)], 255); return m
def stroke_mask(shape, lines, w):
    m = np.zeros(shape[:2], np.uint8)
    for l in lines: cv2.polylines(m, [np.round(np.array(l)).astype(np.int32)], False, 255, w, cv2.LINE_AA)
    return m
def carve(img, poly, grow=12, core=9, seeds=None, bans=None, rounds=4):
    """The outline somebody would cut along: a rough polygon, made exact by colour."""
    m = poly_mask(img.shape, poly) if not isinstance(poly, np.ndarray) else poly
    k = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    outer, inner = cv2.dilate(m, k(grow)), cv2.erode(m, k(core)); x, y, w, h = cv2.boundingRect(outer)
    x0, y0, x1, y1 = max(0, x - 20), max(0, y - 20), min(img.shape[1], x + w + 20), min(img.shape[0], y + h + 20)
    g = np.where(outer > 0, cv2.GC_PR_BGD, cv2.GC_BGD).astype(np.uint8); g[m > 0] = cv2.GC_PR_FGD; g[inner > 0] = cv2.GC_FGD
    if seeds is not None: g[seeds > 0] = cv2.GC_FGD
    if bans is not None: g[bans > 0] = cv2.GC_BGD
    c = g[y0:y1, x0:x1].copy(); cv2.grabCut(img[y0:y1, x0:x1], c, None, np.zeros((1, 65)), np.zeros((1, 65)), rounds, cv2.GC_INIT_WITH_MASK)
    out = np.zeros(img.shape[:2], np.uint8); out[y0:y1, x0:x1] = np.where((c == 1) | (c == 3), 255, 0)
    n, lab, st, _ = cv2.connectedComponentsWithStats(out); keep = np.zeros_like(out)
    for i in range(1, n):
        if st[i, 4] > 400: keep[lab == i] = 255
    return keep
def smooth(a, r=2.4): return np.clip((cv2.GaussianBlur(cv2.medianBlur(a, 7), (0, 0), r).astype(np.float32) - 100) * 2.6, 0, 255).astype(np.uint8)
def bleed(img, a, r=10):
    """Colours of the edge carried outward, so that nothing of what lay behind shows."""
    solid = cv2.erode((a > 200).astype(np.uint8), np.ones((3, 3), np.uint8)); hole = ((solid == 0) & (cv2.dilate(solid, np.ones((2 * r + 1, 2 * r + 1), np.uint8)) > 0)).astype(np.uint8)
    out = img.copy(); lab = cv2.distanceTransformWithLabels(1 - solid, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)[1]
    ys, xs = np.where(solid > 0); near = np.zeros((lab.max() + 1, 2), np.int32); near[lab[ys, xs]] = np.stack([ys, xs], 1); q = near[lab]; out[hole > 0] = img[q[..., 0], q[..., 1]][hole > 0]; return out
def turned(a, r):
    """Which way a round body with this outline is turned, from how far each place lies from its edge."""
    dist = np.minimum(cv2.distanceTransform((a > 127).astype(np.uint8), cv2.DIST_L2, 5), r) / r; h = np.sqrt(np.maximum(0, 1 - (1 - dist) ** 2)); h = cv2.GaussianBlur(h, (0, 0), r * 0.16)
    gx, gy = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8 * r, cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8 * r; l = np.sqrt(gx * gx + gy * gy + 1); return np.dstack([255 * (h), (gy / l * 0.5 + 0.5) * 255, (-gx / l * 0.5 + 0.5) * 255]).clip(0, 255).astype(np.uint8)  # b: height, g: up, r: right
def save(name, img, a, feather=0.8, box=None, form=0, **more):
    a = cv2.GaussianBlur(a, (0, 0), feather) if feather else a; x, y, w, h = box or cv2.boundingRect((a > 8).astype(np.uint8)); pad = 0 if box else 4; x0, y0 = max(0, x - pad), max(0, y - pad); x1, y1 = min(img.shape[1], x + w + pad), min(img.shape[0], y + h + pad)
    col = bleed(img, a); cv2.imwrite(f"{OUT}/{name}.webp", np.dstack([col, a])[y0:y1, x0:x1], [cv2.IMWRITE_WEBP_QUALITY, 92])
    if form: cv2.imwrite(f"{OUT}/{name}.n.webp", turned(a, form)[y0:y1, x0:x1], [cv2.IMWRITE_WEBP_QUALITY, 90])
    units[name] = dict(w=x1 - x0, h=y1 - y0, x=x0, y=y0, **more, **({"form": 1} if form else {}))
def warp(img, src, dst, size, inter=cv2.INTER_CUBIC):
    M = cv2.getAffineTransform(np.float32(src), np.float32(dst)) if len(src) == 3 else cv2.getPerspectiveTransform(np.float32(src), np.float32(dst))
    return cv2.warpAffine(img, M, size, flags=inter, borderMode=cv2.BORDER_REPLICATE) if len(src) == 3 else cv2.warpPerspective(img, M, size, flags=inter)

def hsv(img): b, g, r = [img[..., i].astype(np.float32) for i in range(3)]; v = np.maximum(np.maximum(b, g), r); return r, g, b, v / 255, (v - np.minimum(np.minimum(b, g), r)) / (v + 1)
def not_bone(img): r, g, b, v, s = hsv(img); return ((s > .36) | (v < .40) | (b >= r - 3) | (g > r)).astype(np.uint8) * 255
def not_skin(img): r, g, b, v, s = hsv(img); return ((v < .24) | (b >= r - 6)).astype(np.uint8) * 255
# ---- the truss: one bay that goes on into itself. A top node to the next is 508, top rail to bottom rail 414.
A, B, C, E = (577, 150), (856, 564), (2093, 150), (1864, 551); P, H = 508, 414
def frame():
    bone_a = stroke_mask(glass.shape, [[A, (1000, 156)], [A, B], [(440, 566), B]], 58) | stroke_mask(glass.shape, [[A, A], [B, B]], 150)
    bone_c = stroke_mask(glass.shape, [[(1760, 157), C], [E, C], [E, (2030, 553)]], 58) | stroke_mask(glass.shape, [[C, C], [E, E]], 150)
    core_a = stroke_mask(glass.shape, [[A, (1000, 156)], [A, B], [(440, 566), B]], 24) | stroke_mask(glass.shape, [[A, A], [B, B]], 84)
    core_c = stroke_mask(glass.shape, [[(1760, 157), C], [E, C], [E, (2030, 553)]], 24) | stroke_mask(glass.shape, [[C, C], [E, E]], 84)
    # above the top rail and under the lower one nothing of racks and shoulders stays but a round back to each node
    ban = np.zeros(glass.shape[:2], np.uint8); ban[:131] = 255; ban[592:] = 255
    for n in (A, C): cv2.ellipse(ban, (n[0], n[1] + 6), (78, 82), 0, 0, 360, 0, -1)
    for n in (B, E): cv2.ellipse(ban, (n[0], n[1] - 4), (74, 66), 0, 0, 360, 0, -1)
    ban |= cv2.morphologyEx(not_bone(glass), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) & ~core_a & ~core_c
    ma, mc = carve(glass, bone_a, 3, 6, core_a, ban), carve(glass, bone_c, 3, 6, core_c, ban); ma[ban > 0] = 0; mc[ban > 0] = 0
    W, HH, ox, oy = P * 4, 640, P, 110 # A of the middle bay stands at (ox + P, oy)
    canvas, alpha = np.zeros((HH, W, 3), np.float32), np.zeros((HH, W), np.float32)
    def lay(m, src, dst, keep):
        nonlocal canvas, alpha
        col = warp(bleed(glass, m, 12), src, dst, (W, HH)).astype(np.float32); a = cv2.GaussianBlur(warp(m, src, dst, (W, HH), cv2.INTER_LINEAR), (0, 0), 0.8).astype(np.float32) / 255 * keep; canvas = canvas + col * a[..., None]; alpha = alpha + a
    X, Y = np.meshgrid(np.arange(W), np.arange(HH)); ramp = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1).astype(np.float32)
    for k in range(-1, 4):
        ax, bx = ox + k * P, ox + k * P + (B[0] - A[0]); y0, y1 = oy, oy + H
        # from the right half of A down to the left half of B, and the rails to both sides
        right_of_a = np.where(Y < (y0 + y1) / 2 + 60, ramp(X, ax - 7, ax + 7) * (1 - ramp(X, ax + 300, ax + 330)), ramp(X, bx - P + 150, bx - P + 172) * (1 - ramp(X, bx - 7, bx + 7)))
        lay(ma, [A, B, (A[0] + 300, A[1] + 3)], [(ax, y0), (bx, y1), (ax + 300, y0)], right_of_a)
        cx = ax + P; left_of_c = np.where(Y < (y0 + y1) / 2 + 60, (1 - ramp(X, cx - 7, cx + 7)) * ramp(X, cx - 208, cx - 178), (1 - ramp(X, bx + 150, bx + 172)) * ramp(X, bx - 7, bx + 7))
        lay(mc, [C, E, (C[0] - 300, C[1] + 4)], [(cx, y0), (bx, y1), (cx - 300, y0)], left_of_c)
    a = (alpha * 255).clip(0, 255).astype(np.uint8); 
    fit = np.zeros((HH, W), np.uint8) # nothing beyond the rails, the struts and the flare of bone round a node
    for k in range(-1, 5):
        ax, bx = ox + k * P, ox + k * P + (B[0] - A[0]); cv2.rectangle(fit, (ax, oy - 12), (ax + P, oy + 24), 255, -1); cv2.rectangle(fit, (bx, oy + H - 19), (bx + P, oy + H + 21), 255, -1)
        for q in ((ax, oy), (bx, oy + H)): cv2.circle(fit, q, 104, 255, -1)
        cv2.line(fit, (ax, oy), (bx, oy + H), 255, 56); cv2.line(fit, (bx, oy + H), (ax + P, oy), 255, 56)
    a = cv2.min(a, fit)
    k9 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)); big = cv2.resize(a, None, fx=1, fy=1); a = cv2.min(cv2.GaussianBlur(cv2.morphologyEx(cv2.morphologyEx((big > 127).astype(np.uint8) * 255, cv2.MORPH_CLOSE, k9), cv2.MORPH_OPEN, k9), (0, 0), 2.2), 255); a = np.clip((a.astype(np.float32) - 88) * 3.2, 0, 255).astype(np.uint8)
    img = (canvas / np.maximum(alpha, .01)[..., None]).clip(0, 255).astype(np.uint8); img = bleed(img, a); return img, a, ox + P, oy
img, a, x0, y0 = frame()
save("frame", img, a, 0, (x0, y0 - 80, P, H + 160), nodeTop=[0, 80], nodeLow=[B[0] - A[0], 80 + H])
# the cap that lies over the root of an arm: a top node by itself
cap = np.zeros_like(a); cv2.circle(cap, (x0, y0), 74, 255, -1); cap = cv2.GaussianBlur(cv2.min(cap, a), (0, 0), 1.2); save("cap", img, cap, 0, (x0 - 84, y0 - 84, 168, 168))

# ---- a glasshouse of one bay, and the muscle that runs behind everything
g0 = np.zeros(glass.shape[:2], np.uint8); g0[168:526, 1010:1518] = 255; save("green", glass, g0, 0, (1010, 168, 508, 358))
strip = cv2.resize(glass[468:518, 1004:1234], (230, 64)); strip = np.hstack([strip, strip[:, ::-1]]).astype(np.float32); wall = np.zeros((460, 460, 3), np.float32); wall[:] = (38, 24, 44)
rng = np.random.default_rng(4); ys, xs = np.mgrid[0:460, 0:460].astype(np.float32)
for k, (y, dark, thick, wave, ph) in enumerate([(30, .34, 1.1, 26, 0), (330, .36, 1.2, 30, 2), (180, .38, 1.4, 34, 4), (95, .5, 1.0, 22, 1), (265, .52, 1.1, 26, 3.3), (400, .62, 1.0, 12, 5), (20, .66, .8, 10, 2.2), (372, .92, .95, 6, .5)]):
    yy = (ys - y - wave * np.sin(xs / 460 * 2 * np.pi + ph)) / thick; xx = (xs + k * 97) % 460; s = cv2.remap(strip, xx, yy.clip(0, 63), cv2.INTER_LINEAR); m = ((yy > 2) & (yy < 60)).astype(np.float32); m = cv2.GaussianBlur(m, (0, 0), 1.2)[..., None]; edge = (.55 + .45 * np.sin(np.clip(yy / 62, 0, 1) * np.pi))[..., None]; wall = wall * (1 - m) + s * dark * edge * m
cv2.imwrite(f"{OUT}/muscle.webp", wall.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92]); units["muscle"] = dict(w=460, h=460)

# ---- organs
F = lambda *p: [(x - 320, y) for x, y in p] # read off a crop of the fight
def ell(cx, cy, rx, ry): return [(cx + rx * np.sign(np.cos(t)) * abs(np.cos(t)) ** .72, cy + ry * np.sign(np.sin(t)) * abs(np.sin(t)) ** .72) for t in np.linspace(0, 6.283, 60)]
save("cells", fight, carve(fight, ell(907, 278, 58, 54), 3, 5), 1); save("tubes2", fight, carve(fight, F((1130, 212), (1168, 212), (1168, 328), (1130, 328)), 2, 3), 1); save("tubes3", fight, carve(fight, F((1287, 217), (1334, 217), (1334, 322), (1287, 322)), 2, 3), 1)
struts = stroke_mask(fight.shape, [[(300, 70), (521, 434)], [(712, 185), (532, 440)]], 80); body = cv2.warpAffine(poly_mask(fight.shape, ell(527, 243, 133, 72)), cv2.getRotationMatrix2D((527, 243), -9, 1), (2172, 724)); sac = cv2.inpaint(fight, struts & cv2.dilate(body, np.ones((9, 9))), 9, cv2.INPAINT_TELEA); save("sac", sac, body, 1.2)

# ---- boxes and what holds them
G = lambda x0, y0, x1, y1: [(x0 + 440, y0 + 60), (x1 + 440, y0 + 60), (x1 + 440, y1 + 60), (x0 + 440, y1 + 60)]
for n, r in dict(red=G(130, 548, 367, 655), yellow=G(463, 543, 721, 655)).items(): x, y = map(int, r[0]); w, h = int(r[2][0] - x), int(r[2][1] - y); cv2.imwrite(f"{OUT}/box-{n}.webp", glass[y:y + h, x:x + w], [cv2.IMWRITE_WEBP_QUALITY, 92]); units[f"box-{n}"] = dict(w=w, h=h)
for n, (x0_, y0_, x1_, y1_) in dict(blue=(1115, 553, 1350, 650), olive=(1399, 551, 1619, 646)).items(): x, y, w, h = int(x0_ * D), int(y0_ * D), int((x1_ - x0_) * D), int((y1_ - y0_) * D); cv2.imwrite(f"{OUT}/box-{n}.webp", glass[y:y + h, x:x + w], [cv2.IMWRITE_WEBP_QUALITY, 92]); units[f"box-{n}"] = dict(w=w, h=h)
rail = glass[142:172, 700:900]; cv2.imwrite(f"{OUT}/rail.webp", np.hstack([rail, rail[:, ::-1]]), [cv2.IMWRITE_WEBP_QUALITY, 92]); units["rail"] = dict(w=400, h=30)

# ---- three arms, each with a hand that does something else
R = lambda *p: [(x + 1200, y) for x, y in p]
spread = R((292, 104), (345, 116), (430, 130), (475, 158), (498, 210), (498, 330), (488, 370), (482, 450), (472, 560), (455, 598), (438, 604), (420, 612), (395, 624), (350, 642), (330, 630), (285, 645), (274, 630), (300, 608), (262, 618), (243, 606), (252, 585), (305, 530), (346, 470), (340, 440), (290, 446), (232, 472), (216, 462), (230, 432), (290, 392), (375, 362), (398, 340), (402, 290), (365, 245), (310, 213), (232, 222), (195, 215), (215, 170), (255, 140))
save("arm-spread", fight, smooth(carve(fight, spread, 9, 8, bans=not_skin(fight))), 0, form=34)
press = F((912, 0), (945, 50), (1000, 95), (1036, 130), (1052, 170), (1045, 230), (1020, 290), (975, 322), (905, 400), (888, 470), (905, 488), (915, 503), (932, 498), (965, 440), (1015, 402), (1060, 390), (1088, 388), (1130, 462), (1152, 466), (1152, 440), (1122, 385), (1094, 330), (1098, 290), (1130, 235), (1160, 160), (1165, 100), (1140, 60), (1088, 32), (1040, 0))
save("arm-press", fight, smooth(carve(fight, press, 8, 7, bans=not_skin(fight))), 0, form=34)
fist = F((1240, 0), (1275, 45), (1370, 112), (1392, 162), (1550, 252), (1566, 302), (1598, 312), (1607, 352), (1624, 370), (1704, 336), (1712, 290), (1700, 265), (1640, 235), (1590, 213), (1525, 150), (1472, 78), (1444, 12), (1430, 0))
save("arm-fist", fight, smooth(carve(fight, fist, 8, 7, bans=not_skin(fight))), 0, form=30)

# ---- a part in its collar
part = d((180, 300), (250, 262), (330, 232), (440, 205), (530, 190), (512, 170), (560, 130), (640, 85), (740, 64), (830, 76), (900, 108), (930, 132), (1296, 132), (1296, 108), (1312, 92), (1560, 96), (1642, 160), (1644, 408), (1590, 458), (1330, 474), (1290, 484), (1100, 492), (1060, 500), (1010, 540), (960, 556), (880, 530), (800, 540), (700, 520), (620, 478), (560, 450), (540, 420), (440, 445), (300, 512), (262, 470), (220, 380))
save("hammer", hammer, carve(hammer, part, 5, 5), 0.9)

# ---- what stands at both ends of her, and what she gives her heat off by
save("ring", whole, carve(whole, d(*[(108 + 90 * np.cos(t), 416 + 130 * np.sin(t)) for t in np.linspace(0, 6.283, 40)]) , 6, 6, bans=poly_mask(whole.shape, d((205, 280), (420, 280), (420, 560), (205, 560)))), 0.9)
near = d((0, 22), (45, 24), (92, 56), (128, 110), (158, 180), (184, 262), (194, 330), (190, 400), (172, 460), (140, 522), (90, 566), (40, 588), (0, 594)); m = carve(fight, near, 6, 6); m[:, :3] = m[:, 3:6]; save("dock", fight, m, 0.9)
save("engines", whole, carve(whole, d((1782, 232), (1812, 196), (1880, 188), (1960, 198), (1988, 215), (1988, 372), (1960, 382), (1880, 400), (1782, 372)), 5, 5), 0.9)
# Heat leaves her by flat plates that lie on the frame: one piece of the painter's red, cut out of a plane of it, nothing of its outline.
heat = whole[72:112, 760:860]; cv2.imwrite(f"{OUT}/heat.webp", cv2.resize(np.hstack([heat, heat[:, ::-1]]), (400, 80), interpolation=cv2.INTER_CUBIC), [cv2.IMWRITE_WEBP_QUALITY, 92]); units["heat"] = dict(w=400, h=80)

# ---- the ship she holds, what a blow leaves, the city
ship = F((1108, 470), (1210, 440), (1230, 424), (1330, 418), (1350, 366), (1430, 362), (1450, 420), (1560, 402), (1700, 380), (1770, 350)) + R((560, 350), (640, 332), (810, 342), (815, 372), (850, 390), (852, 432), (820, 450), (822, 498), (740, 516), (560, 556), (300, 600), (140, 606), (0, 640)) + F((1520, 640), (1380, 634), (1120, 652), (1110, 600))
bar = F((1448, 372), (1560, 352), (1596, 312), (1740, 280), (1754, 296), (1758, 380), (1720, 384), (1716, 312), (1612, 345), (1572, 386), (1452, 414))
saw = F(*[(1042 + 96 * np.cos(t), 574 + 114 * np.sin(t)) for t in np.linspace(0, 6.283, 40)]); sm = poly_mask(fight.shape, ship) | poly_mask(fight.shape, saw) | poly_mask(fight.shape, bar); hands = cv2.dilate(cv2.max(poly_mask(fight.shape, spread), poly_mask(fight.shape, fist)), np.ones((17, 17), np.uint8))
filled = cv2.inpaint(fight, hands & sm, 9, cv2.INPAINT_TELEA); save("raider", filled, carve(fight, sm, 4, 5, seeds=hands & sm), 0.9)
b, g, r = [fight[..., i].astype(int) for i in range(3)]; red = ((r - g > 46) & (r - b > 38) & (r < 205) & (g < 95)).astype(np.uint8) * 255; box = poly_mask(fight.shape, F((862, 478), (938, 478), (934, 560), (892, 604), (862, 604))); blood = cv2.morphologyEx(red & box, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); save("wound", fight, blood, 1)
drop = red & poly_mask(fight.shape, F((862, 622), (886, 622), (886, 652), (862, 652))); save("drop", fight, cv2.dilate(drop, np.ones((3, 3), np.uint8)), 0.8)
save("city", fight, carve(fight, R((355, 92), (445, 58), (540, 48), (640, 44), (650, 16), (702, 16), (712, 44), (800, 42), (800, 28), (860, 40), (969, 46), (969, 108), (360, 104)), 5, 5), 0.8)
save("small", fight, carve(fight, R((578, 168), (600, 158), (690, 148), (712, 148), (712, 170), (600, 182), (580, 180)), 4, 3), 0.7)
# ---- who is aboard, at the size they have beside a container
if len(sys.argv) > 3:
    for n in ("ngaire", "pim", "wiebke", "junho", "luis"):
        i = cv2.imread(f"{sys.argv[3]}/{n}.webp", cv2.IMREAD_UNCHANGED); k = 150 / i.shape[0]; i = cv2.resize(i, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); cv2.imwrite(f"{OUT}/person-{n}.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 92]); units[f"person-{n}"] = dict(w=i.shape[1], h=i.shape[0])
json.dump(units, open(f"{OUT}/units.json", "w")); print({k: (v["w"], v["h"]) for k, v in units.items()})
# a sheet to look at
cells = []
for n in units:
    i = cv2.imread(f"{OUT}/{n}.webp", cv2.IMREAD_UNCHANGED); i = i if i.shape[2] == 4 else np.dstack([i, np.full(i.shape[:2], 255, np.uint8)]); k = min(300 / i.shape[1], 260 / i.shape[0], 1.0); i = cv2.resize(i, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); t = np.full((290, 310, 3), (150, 170, 90), np.uint8); al = i[..., 3:] / 255.; t[5:5 + i.shape[0], 5:5 + i.shape[1]] = (i[..., :3] * al + t[5:5 + i.shape[0], 5:5 + i.shape[1]] * (1 - al)).astype(np.uint8); cv2.putText(t, n, (8, 284), 0, .5, (0, 0, 0), 1); cells.append(t)
while len(cells) % 6: cells.append(np.full((290, 310, 3), (150, 170, 90), np.uint8))
cv2.imwrite(f"{OUT}/sheet.jpg", np.vstack([np.hstack(cells[i:i + 6]) for i in range(0, len(cells), 6)]))
