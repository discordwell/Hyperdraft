"""Cuts what a fight needs besides her body: python cut-fight.py <folder with the key pictures> <out folder>
One arm without a hand, four hands that fit its wrist, one clean raider with its saw and its hammer loose, a captured hammer in its collar, blood, a missile, a container."""
import sys, os
from cutting import *
KEY = sys.argv[1]; OUT[0] = sys.argv[2]; os.makedirs(OUT[0], exist_ok=True)
read = lambda n: cv2.imread(f"{KEY}/{n}.png")[:, :, :3]
f2, f3, bc, ph = (read(n) for n in ("fight-2", "fight-3", "bc", "part-hammer-2"))
P = lambda x0, y0, z, *p: [(x0 + x / z, y0 + y / z) for x, y in p]
def grow(m, r): return cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))

# ---- the arm: elbow and forearm as painted; the upper arm, which the page cuts off there, goes on with one out of another picture and runs on a little beyond the shoulder
pad = 260; big = cv2.copyMakeBorder(f3, pad, 0, 0, 0, cv2.BORDER_REPLICATE)
limb = [(247, 0), (215, 20), (180, 48), (140, 83), (118, 103), (114, 125), (124, 143), (150, 160), (163, 182), (170, 216), (198, 285), (225, 326), (266, 372), (312, 422), (345, 456), (372, 500), (382, 545), (450, 545), (474, 520), (466, 497), (452, 468), (425, 440), (400, 412), (375, 375), (346, 330), (320, 285), (300, 240), (282, 200), (268, 170), (264, 142), (276, 125), (305, 101), (316, 84), (340, 50), (375, 25), (400, 10), (402, 0)]
m = carve(f3, limb, 5, 6); m = cv2.copyMakeBorder(m, pad, 0, 0, 0, cv2.BORDER_CONSTANT, value=0); col = bleed(big, m, 12)
E_, Q, ax = np.array([150, 120 + pad], float), np.array([268, 44 + pad], float), np.array([.868, -.497]); X, Y = np.meshgrid(np.arange(big.shape[1], dtype=np.float32), np.arange(big.shape[0], dtype=np.float32))
over = (X - Q[0]) * ax[0] + (Y - Q[1]) * ax[1]; side = (X - Q[0]) * ax[1] - (Y - Q[1]) * ax[0]
upper = [(500, 0), (520, 0), (566, 26), (597, 55), (640, 120), (690, 205), (740, 285), (757, 320), (712, 348), (670, 306), (585, 246), (525, 186), (485, 146), (425, 62), (388, 0)]; mu = carve(f2, upper, 4, 6); up_, out_, c0, big_ = np.array([-.658, -.754]), np.array([.754, -.658]), np.array([661., 253.]), 1.32 # a longer upper arm out of another picture, laid on where both are equally wide
mx, my = [(c0[i] + up_[i] * over / big_ + out_[i] * (side / (big_ * .90) + 5)).astype(np.float32) for i in range(2)]; mir_c, mir_a = cv2.remap(bleed(f2, mu, 12), mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), cv2.remap(mu, mx, my, cv2.INTER_LINEAR)
S_ = E_ + ax * 270; past_ = (X - S_[0]) * ax[0] + (Y - S_[1]) * ax[1]; mir_a = np.where((past_ < 66) & (my > 1), mir_a, 0).astype(np.uint8)
w = np.clip((over - 10 + side * .9 + 5) / 10, 0, 1)[..., None]; col = (col * (1 - w) + mir_c * w).astype(np.uint8); a = (m * (1 - w[..., 0]) + mir_a * w[..., 0]).astype(np.uint8); a = smooth(a, 1.6)
def fade(a, at, to, soft): # nothing beyond `at`, seen along the way to `to`, all of it `soft` pixels on
    d_ = np.subtract(to, at) / np.hypot(*np.subtract(to, at)); yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; return (a * np.clip(((xx - at[0]) * d_[0] + (yy - at[1]) * d_[1]) / soft, 0, 1)).astype(np.uint8)
full = a.copy(); a = fade(a, (410, 478 + pad), (150, 120 + pad), 26)
save("limb", col, a, 0, form=30, S=[float(S_[0]), float(S_[1])], E=[150, 120 + pad], W=[410, 478 + pad], half=40)

def widths(a, W, up, step=10, n=14):
    """How far skin reaches to both sides of the line to the wrist, every `step` pixels up from it."""
    d_ = np.subtract(W, up) / np.hypot(*np.subtract(W, up)); s_ = np.array([-d_[1], d_[0]]); out = []
    for i in range(n):
        c = np.array(W, float) - d_ * i * step; e = [0, 0]
        for j, g in enumerate((-1, 1)):
            for r_ in range(0, 150):
                q = c + s_ * g * r_; x, y = int(round(q[0])), int(round(q[1]))
                if not (0 <= x < a.shape[1] and 0 <= y < a.shape[0]) or a[y, x] < 128: break
                e[j] = r_
        out.append(e)
    return out
units["limb"]["wide"] = widths(full, (410, 478 + pad), (150, 120 + pad))
def skin_at(img, a, p, q):
    """The middle colour of skin, not of muscle, between two places on the way to the wrist."""
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; d_ = np.subtract(q, p); t = ((xx - p[0]) * d_[0] + (yy - p[1]) * d_[1]) / (d_ @ d_); r, g, b, v, sat = hsv(img); return np.median(img[(a > 200) & (t > 0) & (t < .8) & (sat < .36) & (v > .5)], 0)
LIMB_SKIN = skin_at(col, full, (367, 412 + pad), (410, 478 + pad))
# ---- hands. `W` the wrist, `from` a place up the forearm, `half` half the width there; `fingers` from the knuckle over the middle joint to the tip, the thumb first
def hand(name, img, poly, W, up, half, fingers, z=1.0, smoothed=1.8, behind=()):
    poly = [tuple(p) for p in poly]
    if z != 1: img = cv2.resize(img, None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC); soft = cv2.GaussianBlur(img, (0, 0), 1.6); img = np.clip(img * 1.7 - soft * .7, 0, 255).astype(np.uint8)
    s = lambda p: [p[0] * z, p[1] * z]; m = carve(img, [s(p) for p in poly], 6, 5, bans=not_skin(img)); mine = skin_at(img, m, s(up), s(W)); img = np.clip(img * np.clip(LIMB_SKIN / mine, .82, 1.2), 0, 255).astype(np.uint8); print(name, "skin at the wrist", mine.round(), "becomes", LIMB_SKIN.round()); save(name, img, fade(smooth(m, smoothed), s(up), s(W), 24 * z), 0, form=24, wide=widths(smooth(m, smoothed), s(W), s(up), 10 * z), step=10 * z, W=s(W), up=s(up), half=half * z, fingers=[[s(p) for p in f] for f in fingers])
    if behind: # the same hand without what lies behind the thing it holds
        u = units[name]; i = cv2.imread(f"{OUT[0]}/{name}.webp", cv2.IMREAD_UNCHANGED); cut = np.zeros(i.shape[:2], np.uint8)
        for b_ in behind: cv2.fillPoly(cut, [np.array([(p[0] * z - u["x"], p[1] * z - u["y"]) for p in b_], np.int32)], 255, cv2.LINE_AA)
        i[..., 3] = cv2.min(i[..., 3], 255 - cv2.GaussianBlur(cut, (0, 0), .8)); cv2.imwrite(f"{OUT[0]}/{name}.front.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 92]); u["front"] = 1
hand("hand-claw", f2, [(672, 318), (690, 345), (702, 378), (706, 420), (715, 445), (712, 462), (698, 476), (675, 497), (671, 520), (664, 548), (678, 575), (676, 592), (690, 600), (703, 597), (712, 570), (708, 545), (725, 520), (755, 503), (790, 499), (813, 507), (830, 530), (835, 570), (830, 590), (826, 612), (838, 630), (850, 630), (865, 600), (872, 570), (873, 520), (868, 505), (856, 490), (880, 492), (900, 512), (920, 545), (922, 570), (915, 590), (918, 607), (930, 613), (942, 608), (955, 575), (960, 550), (950, 500), (962, 500), (975, 520), (985, 540), (985, 570), (982, 595), (992, 607), (1003, 600), (1010, 570), (1017, 545), (1005, 510), (1000, 480), (985, 465), (955, 455), (935, 447), (905, 447), (870, 430), (840, 418), (800, 400), (780, 370), (770, 340), (748, 290)], (752, 405), (706, 325), 40,
     [[(700, 480), (690, 545), (690, 592)], [(822, 490), (856, 545), (842, 622)], [(905, 472), (944, 545), (930, 608)], [(965, 470), (1002, 540), (992, 602)]], behind=[[(640, 440), (694, 466), (716, 488), (742, 512), (730, 540), (715, 610), (640, 620)]])
hand("hand-open", f3, [(1532, 400), (1500, 440), (1475, 465), (1440, 490), (1420, 503), (1390, 513), (1350, 505), (1325, 490), (1310, 480), (1290, 478), (1240, 464), (1222, 465), (1205, 480), (1180, 490), (1163, 497), (1163, 508), (1180, 514), (1205, 510), (1225, 502), (1250, 505), (1275, 515), (1285, 535), (1280, 555), (1240, 565), (1200, 580), (1170, 600), (1140, 615), (1128, 625), (1132, 635), (1145, 638), (1175, 620), (1200, 608), (1240, 600), (1262, 598), (1275, 612), (1265, 635), (1235, 665), (1205, 682), (1180, 690), (1172, 700), (1178, 708), (1200, 708), (1225, 700), (1265, 680), (1295, 660), (1300, 665), (1280, 695), (1270, 705), (1235, 712), (1215, 715), (1222, 725), (1250, 731), (1280, 725), (1300, 728), (1325, 728), (1340, 710), (1355, 690), (1370, 685), (1400, 650), (1420, 620), (1440, 600), (1470, 585), (1485, 565), (1510, 540), (1545, 500), (1578, 462)], (1455, 532), (1502, 485), 45,
     [[(1320, 505), (1240, 485), (1172, 505)], [(1300, 560), (1200, 592), (1134, 628)], [(1318, 610), (1250, 670), (1180, 700)], [(1335, 640), (1290, 700), (1225, 722)], [(1360, 645), (1335, 690), (1305, 722)]], behind=[[(1140, 440), (1420, 440), (1262, 567), (1250, 552), (1140, 530)]])
hand("hand-flat", f2, [(118, 340), (150, 385), (176, 420), (205, 437), (240, 435), (275, 432), (320, 447), (345, 457), (375, 490), (387, 510), (400, 535), (415, 575), (426, 605), (423, 619), (408, 622), (385, 621), (360, 620), (346, 612), (330, 605), (308, 603), (290, 585), (268, 571), (235, 567), (205, 560), (182, 542), (165, 522), (140, 498), (95, 450)], (200, 492), (160, 440), 56,
     [[(300, 545), (318, 575), (338, 602)], [(300, 505), (345, 560), (378, 615)], [(325, 480), (372, 545), (408, 617)], [(345, 465), (388, 520), (422, 612)]])
hand("hand-hang", bc, P(250, 50, 3, (610, 118), (480, 72), (400, 47), (345, 57), (290, 78), (190, 108), (132, 124), (90, 172), (49, 210), (52, 250), (70, 305), (70, 335), (88, 342), (100, 318), (112, 335), (138, 355), (160, 350), (155, 318), (135, 290), (140, 262), (150, 300), (170, 328), (200, 332), (206, 300), (186, 288), (190, 235), (210, 240), (212, 340), (228, 356), (238, 340), (242, 290), (262, 240), (290, 214), (345, 200), (385, 182), (410, 160), (440, 158), (560, 222)), (392, 88), (440, 107), 23,
     [[(325, 125), (330, 140), (324, 165)], [(310, 115), (303, 135), (312, 158)], [(290, 112), (285, 128), (297, 165)], [(280, 105), (268, 125), (277, 160)]], z=2.0)

# ---- the raider, clean: what hands, film and broken plates cover comes from the same ship painted small, laid on by hand-set points
pairs = [((158, 262), (620, 621)), ((133, 322), (597, 680)), ((340, 205), (787, 536)), ((240, 205), (700, 547)), ((145, 405), (617, 759)), ((295, 133), (835, 435)), ((1048, 125), (1298, 375)), ((897, 212), (1365, 425)), ((888, 270), (1342, 471)), ((1487, 180), (1720, 430)), ((1490, 235), (1721, 453)), ((1342, 240), (1685, 481)), ((1342, 290), (1677, 530)), ((1430, 318), (1706, 532)), ((1275, 340), (1634, 571)), ((400, 190), (945, 520)), ((540, 255), (948, 566)), ((205, 358), (690, 700)), ((300, 415), (736, 768)), ((560, 402), (1000, 712)), ((730, 312), (1080, 592)), ((1000, 385), (1480, 632))]
src = np.array([(940 + x / 3.4, 735 + y / 3.4) for (x, y), _ in pairs]); dst = np.array([q for _, q in pairs], float); n = len(dst)
U_ = lambda r2: np.where(r2 > 0, r2 * np.log(np.maximum(r2, 1e-9)), 0); K = U_(((dst[:, None] - dst[None]) ** 2).sum(-1)); A_ = np.block([[K + np.eye(n) * 9000, np.c_[np.ones(n), dst]], [np.c_[np.ones(n), dst].T, np.zeros((3, 3))]]); sol = np.linalg.solve(A_, np.r_[src, np.zeros((3, 2))])
XX, YY = np.meshgrid(np.arange(1774.), np.arange(887.)); q = np.stack([XX, YY], -1).reshape(-1, 2); back = np.concatenate([U_(((c[:, None] - dst[None]) ** 2).sum(-1)) @ sol[:n] + np.c_[np.ones(len(c)), c] @ sol[n:] for c in np.array_split(q, 40)]).reshape(887, 1774, 2).astype(np.float32)
small4 = cv2.resize(f3, None, fx=4, fy=4, interpolation=cv2.INTER_LANCZOS4)
for _ in range(2): # edges made sure again, planes calm
    g = cv2.bilateralFilter(small4, 5, 18, 3); lap = cv2.Laplacian(cv2.GaussianBlur(g, (0, 0), 1.6).astype(np.float32).mean(2), cv2.CV_32F, ksize=5); hi, lo = cv2.dilate(g, np.ones((3, 3), np.uint8)), cv2.erode(g, np.ones((3, 3), np.uint8)); small4 = np.where((lap > 6)[..., None], lo, np.where((lap < -6)[..., None], hi, g))
other = cv2.remap(small4, back[..., 0] * 4 + 1.5, back[..., 1] * 4 + 1.5, cv2.INTER_AREA)
hull = [(540, 539), (575, 517), (602, 507), (621, 490), (650, 485), (662, 501), (680, 480), (708, 468), (712, 462), (722, 464), (724, 436), (727, 464), (738, 462), (741, 450), (744, 460), (775, 459), (822, 459), (835, 435), (1050, 417), (1200, 407), (1288, 403), (1312, 395), (1298, 375), (1330, 362), (1332, 353), (1385, 346), (1386, 322), (1408, 320), (1410, 286), (1416, 320), (1424, 320), (1426, 270), (1430, 320), (1440, 320), (1441, 250), (1446, 320), (1449, 340), (1462, 352), (1466, 306), (1500, 303), (1499, 322), (1506, 360), (1540, 366), (1552, 398), (1700, 412), (1716, 420), (1722, 452), (1720, 490), (1712, 530), (1690, 545), (1675, 552), (1632, 571), (1520, 612), (1480, 634), (1300, 664), (1000, 713), (750, 758), (735, 769), (676, 785), (617, 760), (663, 703), (597, 681), (599, 620), (697, 546), (612, 553), (556, 547)]
arm3 = [(1010, 498), (1080, 470), (1225, 448), (1330, 462), (1420, 500), (1470, 460), (1520, 395), (1560, 330), (1610, 285), (1650, 255), (1774, 220), (1774, 370), (1700, 392), (1600, 470), (1500, 550), (1470, 600), (1420, 660), (1360, 735), (1250, 745), (1130, 740), (1000, 760), (985, 700), (1000, 620)]
cover = grow(poly_mask(f3.shape, arm3), 5); face_hand = poly_mask(f3.shape, P(980, 210, 2, (0, 0), (60, 110), (130, 118), (180, 110), (235, 45), (300, 38), (380, 60), (410, 80), (400, 100), (395, 122), (355, 148), (340, 168), (260, 165), (190, 200), (160, 240), (90, 235), (0, 150)))
ham_head = [(1089, 245), (1198, 229), (1246, 271), (1200, 421), (1055, 418), (1032, 402), (1052, 379)]; post = P(980, 210, 2, (190, 385), (275, 395), (265, 485), (120, 490), (150, 430)); clean = f3.copy()
clean[cover > 0] = other[cover > 0]
# amidships the plating of her own bow goes on, panel after panel, a little smaller each time
top_, low_ = lambda x: 519 - .122 * (x - 950), lambda x: 713 - .163 * (x - 1000)
def panels(x0, x1, u0, u1, up, dn, shrink):
    x = x0; w = (u1 - u0) * shrink
    while x < x1:
        e = min(x + w, x1); gx, gy = np.meshgrid(np.arange(int(x), int(e) + 1), np.arange(380, 760)); u = u0 + (gx - x) / w * (u1 - u0); v = (gy - up(gx)) / (dn(gx) - up(gx)); s = cv2.remap(f3, u.astype(np.float32), (up(u) + v * (dn(u) - up(u))).astype(np.float32), cv2.INTER_CUBIC); ok = (v >= 0) & (v <= 1) & (gx < 1774); clean[gy[ok], gx[ok]] = s[ok]; x += w; w *= shrink
panels(990, 1362, 945, 1008, lambda x: top_(x) - 56, top_, .97); panels(990, 1408, 786, 1000, top_, low_, .92)
mid_, keel = lambda x: 466 - .055 * (x - 1410), lambda x: np.interp(x, [1400, 1480, 1520, 1632, 1675, 1712], [648, 634, 612, 571, 552, 530]); kept = clean.copy(); panels(1408, 1604, 1606, 1673, mid_, keel, .98); panels(1484, 1698, 1402, 1482, lambda x: 409 + 0 * x, mid_, .97)
free = grow(cover, 2) == 0; clean[free] = np.where((XX[free] > 1408)[:, None], f3[free], clean[free])
gone = grow(poly_mask(f3.shape, ham_head) | poly_mask(f3.shape, post) | poly_mask(f3.shape, [(1034, 400), (1130, 400), (1130, 440), (1040, 450)]), 5); shift = np.roll(np.roll(clean, 158, 1), -13, 0); clean[gone > 0] = shift[gone > 0]
ma = poly_mask(f3.shape, hull); body = np.where(cover > 0, ma, carve(clean, ma, 3, 5, seeds=cover & ma)); deck = np.zeros_like(ma); cv2.fillPoly(deck, [np.array([(1000, 300), (1290, 300), (1290, 404), (1000, 421)], np.int32)], 255); body[deck > 0] = 0; body = body.astype(np.uint8)
save("raider", clean, body, .8)
UR = units["raider"]
# the hammer on its post: the face under the hand is a plane of colour that goes on
hm = f3.copy(); face = poly_mask(f3.shape, [(1092, 248), (1194, 233), (1149, 363), (1055, 377)]); hid = grow(face_hand, 14); ok = (cv2.erode(face, np.ones((9, 9))) > 0) & (hid == 0); ys, xs = np.where(ok); coef = np.linalg.lstsq(np.c_[xs, ys, np.ones(len(xs))], f3[ys, xs].astype(float), rcond=None)[0]
hs = poly_mask(f3.shape, ham_head); left_of = (XX - 1198) * (365 - 229) - (YY - 229) * (1150 - 1198) < 0; ys, xs = np.where((hid > 0) & (hs > 0) & left_of); hm[ys, xs] = (np.c_[xs, ys, np.ones(len(xs))] @ coef + np.random.default_rng(1).normal(0, 2.2, (len(xs), 1))).clip(0, 255)
cv2.fillPoly(hm, [np.array([(1034, 402), (1052, 379), (1092, 248), (1086, 247), (1066, 312)], np.int32)], (120, 104, 118), cv2.LINE_AA); cv2.polylines(hm, [np.array([(1052, 379), (1092, 247), (1198, 230)], np.int32)], False, (176, 160, 172), 2, cv2.LINE_AA)
save("hammer-rail", hm, carve(hm, hs | poly_mask(f3.shape, post), 2, 3, seeds=hs & grow(hid, 3)), .8)
# the saw: its visible third unrolled, three times round, so that it can turn
cx, cy, rx, ry, N = 618., 667.5, 113., 118.5, 256; t0, span = np.radians(106), np.radians(120); gy, gx = np.mgrid[0:2 * N, 0:2 * N].astype(np.float32); u, v = (gx - N + .5) / N * 1.06, (gy - N + .5) / N * 1.06; r = np.hypot(u, v); th = (np.arctan2(v, u) - t0) % span + t0; th = np.where(r < .56, np.pi, th).astype(np.float32); take = lambda t: cv2.remap(f3, (cx + r * np.cos(t) * rx).astype(np.float32), (cy + r * np.sin(t) * ry).astype(np.float32), cv2.INTER_CUBIC).astype(np.float32); one = np.radians(12); join = np.clip((th - (t0 + span - one)) / one, 0, 1)[..., None] * (r >= .56)[..., None]; disc = (take(th) * (1 - join) + take(th - span) * join).clip(0, 255).astype(np.uint8); g = cv2.cvtColor(disc, cv2.COLOR_BGR2GRAY)
am = ((g > 62) | (r < .84)).astype(np.uint8) * 255; am[r > 1.045] = 0; am = cv2.morphologyEx(cv2.morphologyEx(am, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); red = (disc[..., 2].astype(int) - disc[..., 1] > 44) & (r > .8); disc[red] = (150, 142, 160); save("saw", disc, am, 1.0, (0, 0, 2 * N, 2 * N), at=[cx - UR["x"], cy - UR["y"]], rx=rx * 1.06, ry=ry * 1.06)
sil = np.zeros((900, 1680), np.uint8); sil[180:180 + UR["h"], 240:240 + UR["w"]] = cv2.imread(f"{OUT[0]}/raider.webp", cv2.IMREAD_UNCHANGED)[..., 3]; cv2.ellipse(sil, (int(cx - UR["x"] + 240), int(cy - UR["y"] + 180)), (113, 118), 0, 0, 360, 255, -1)
sil = cv2.morphologyEx((sil > 100).astype(np.uint8) * 255, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (221, 221))); sil = grow(sil, 20); sd = cv2.distanceTransform(sil, cv2.DIST_L2, 5) - cv2.distanceTransform(255 - sil, cv2.DIST_L2, 5); sd = cv2.GaussianBlur(sd, (0, 0), 9)
cv2.imwrite(f"{OUT[0]}/film.webp", cv2.resize((sd * 2 + 128).clip(0, 255).astype(np.uint8), (840, 450), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 101]); units["film"] = dict(w=1680, h=900, x=240, y=180)
units["raider"]["hammer"] = [units["hammer-rail"]["x"] - UR["x"], units["hammer-rail"]["y"] - UR["y"]]
units["raider"]["jets"] = [[1719 - UR["x"], 438 - UR["y"]], [1722 - UR["x"], 474 - UR["y"]], [1709 - UR["x"], 514 - UR["y"]]]
# far off: the same ship painted small, and the ships of the second picture
save("far-a", f3, carve(f3, P(940, 735, 3.4, (40, 290), (55, 230), (90, 190), (180, 150), (290, 130), (570, 140), (575, 60), (600, 42), (715, 48), (732, 70), (728, 130), (1000, 140), (1048, 125), (1085, 95), (1120, 68), (1150, 60), (1185, 10), (1200, 95), (1260, 72), (1285, 75), (1310, 130), (1460, 160), (1488, 180), (1490, 240), (1470, 300), (1420, 320), (1340, 320), (1275, 342), (1100, 375), (900, 408), (740, 412), (560, 405), (300, 425), (170, 428), (80, 390)), 4, 3), .6); save("far-b", f2, carve(f2, [(1421, 240), (1480, 212), (1545, 195), (1590, 180), (1610, 165), (1618, 180), (1660, 188), (1700, 194), (1702, 225), (1680, 232), (1560, 250), (1480, 246)], 4, 3), .6)
save("station", f2, carve(f2, [(1055, 104), (1200, 92), (1235, 62), (1350, 50), (1500, 44), (1530, 30), (1580, 30), (1640, 22), (1774, 12), (1774, 108), (1300, 108)], 4, 3), .6)
save("missile", f2, carve(f2, P(1130, 220, 2, (850, 345), (868, 322), (935, 303), (1038, 292), (1062, 302), (1070, 330), (1058, 350), (1000, 354), (940, 362), (905, 352)), 3, 3), .6)
save("jet", f2, (np.clip(cv2.GaussianBlur(f2, (0, 0), .8)[..., 0].astype(np.float32) * 1.5 - 90, 0, 255) * (poly_mask(f2.shape, [(1663, 365), (1720, 368), (1720, 388), (1666, 390)]) > 0)).astype(np.uint8), 0)

# ---- the captured hammer in its collar
part = [(445, 205), (520, 165), (640, 152), (700, 105), (780, 82), (850, 70), (930, 64), (1000, 62), (1052, 76), (1085, 110), (1112, 150), (1300, 133), (1410, 122), (1410, 85), (1465, 64), (1720, 78), (1818, 122), (1818, 445), (1786, 480), (1800, 505), (1800, 520), (1730, 530), (1600, 545), (1440, 578), (1312, 592), (1262, 612), (1130, 632), (1000, 662), (900, 690), (868, 723), (570, 723), (610, 680), (650, 625), (640, 590), (590, 560), (560, 520), (520, 505), (460, 450), (445, 430)]
save("captured", ph, carve(ph, part, 4, 6), .9)
# ---- blood, box, the bar a hand lifts it by
b, g_, r_ = [f3[..., i].astype(int) for i in range(3)]; red = ((r_ - g_ > 34) & (r_ < 215) & (g_ < 95)).astype(np.uint8) * 255
save("blood", f3, cv2.morphologyEx(red & poly_mask(f3.shape, [(476, 640), (504, 648), (508, 690), (500, 712), (494, 722), (488, 756), (492, 772), (478, 780), (464, 770), (470, 750), (482, 735), (480, 690)]), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), .8); save("drop", f3, cv2.morphologyEx(red & poly_mask(f3.shape, [(412, 795), (444, 795), (444, 827), (412, 827)]), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), .7)
crate = bc[218:281, 250:384] if False else bc[219:278, 222:382]; crate = cv2.resize(crate, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
save("crate", bc, carve(bc, P(0, 0, .9208, (201, 205), (352, 203), (352, 257), (203, 257)), 2, 3), .5); save("bar", bc, carve(bc, P(250, 50, 3, (70, 322), (105, 330), (115, 345), (90, 398), (150, 402), (270, 402), (250, 330), (255, 318), (292, 402), (342, 432), (342, 505), (290, 505), (292, 455), (260, 430), (90, 425), (48, 440), (38, 500), (-28, 505), (-28, 440), (30, 400)), 2, 2), .5)
finish(); print({k: (v["w"], v["h"]) for k, v in units.items()})
