"""What every cutting script here needs: an outline made exact by colour, edges carried outward, the way a form is turned, saving."""
import numpy as np, cv2, os, json
OUT, units = [None], {}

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
    col = bleed(img, a); cv2.imwrite(f"{OUT[0]}/{name}.webp", np.dstack([col, a])[y0:y1, x0:x1], [cv2.IMWRITE_WEBP_QUALITY, 92])
    if form: cv2.imwrite(f"{OUT[0]}/{name}.n.webp", turned(a, form)[y0:y1, x0:x1], [cv2.IMWRITE_WEBP_QUALITY, 90])
    units[name] = dict(w=x1 - x0, h=y1 - y0, x=x0, y=y0, **more, **({"form": 1} if form else {}))
def warp(img, src, dst, size, inter=cv2.INTER_CUBIC):
    M = cv2.getAffineTransform(np.float32(src), np.float32(dst)) if len(src) == 3 else cv2.getPerspectiveTransform(np.float32(src), np.float32(dst))
    return cv2.warpAffine(img, M, size, flags=inter, borderMode=cv2.BORDER_REPLICATE) if len(src) == 3 else cv2.warpPerspective(img, M, size, flags=inter)

def hsv(img): b, g, r = [img[..., i].astype(np.float32) for i in range(3)]; v = np.maximum(np.maximum(b, g), r); return r, g, b, v / 255, (v - np.minimum(np.minimum(b, g), r)) / (v + 1)
def not_bone(img): r, g, b, v, s = hsv(img); return ((s > .36) | (v < .40) | (b >= r - 3) | (g > r)).astype(np.uint8) * 255
def not_skin(img): r, g, b, v, s = hsv(img); return ((v < .24) | (b >= r - 6)).astype(np.uint8) * 255

def finish():
    """units.json and a sheet to look at."""
    json.dump(units, open(f"{OUT[0]}/units.json", "w")); cells = []
    for n in units:
        i = cv2.imread(f"{OUT[0]}/{n}.webp", cv2.IMREAD_UNCHANGED); i = i if i.shape[2] == 4 else np.dstack([i, np.full(i.shape[:2], 255, np.uint8)]); k = min(460 / i.shape[1], 340 / i.shape[0], 1.0); i = cv2.resize(i, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); t = np.full((370, 470, 3), (150, 170, 90), np.uint8); al = i[..., 3:] / 255.; t[5:5 + i.shape[0], 5:5 + i.shape[1]] = (i[..., :3] * al + t[5:5 + i.shape[0], 5:5 + i.shape[1]] * (1 - al)).astype(np.uint8); cv2.putText(t, f"{n} {units[n]['w']}x{units[n]['h']}", (8, 364), 0, .5, (0, 0, 0), 1); cells.append(t)
    while len(cells) % 4: cells.append(np.full((370, 470, 3), (150, 170, 90), np.uint8))
    cv2.imwrite(f"{OUT[0]}/sheet.jpg", np.vstack([np.hstack(cells[i:i + 4]) for i in range(0, len(cells), 4)]))
