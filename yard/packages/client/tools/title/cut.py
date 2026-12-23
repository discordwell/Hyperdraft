"""The title's street, taken apart: Lantern Row's painting seen in a mirror, so that Augie looks into the theatre's light.

Writes public/title/: `sky.webp`; `city.webp`, the street with its skyline cut and the bell, its arm and the marquee painted
out; and `front.webp`, those three each on its own. src/stage/title-street.ts stands them up again at their depths. Where each
lies goes into src/stage/title-cuts.gen.ts. Run it again when the painting changes:

    venv/bin/python cut.py <Lantern Row's painting, as large as there is one> <SAM folder> <packages/client>

The venv and the SAM folder are those of tools/relief/person.sh.
"""
import os
import sys

import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../relief"))
from paintin import paint_in  # noqa: E402

art, models, client = sys.argv[1:4]
# Every number below is in the mirrored painting's own pixels, 1672 by 941.
im = np.asarray(ImageOps.mirror(Image.open(art).convert("RGB"))).astype(np.float32)
H, W = im.shape[:2]
assert (W, H) == (1672, 941), "the numbers below are read off a painting 1672 wide"
CITY_W, SKY_W = 1400, 480


def net(file):
    o = ort.SessionOptions()
    o.intra_op_num_threads = 4
    return ort.InferenceSession(os.path.join(models, file), o)


encoder, decoder = net("vision_encoder.onnx"), net("prompt_encoder_mask_decoder.onnx")


def sam(box, asked):
    """SAM's mask for each few clicks (in, out) on a part of the painting."""
    x0, y0, x1, y1 = box
    rgb = cv2.resize(im[y0:y1, x0:x1] / 255, (1024, 1024), interpolation=cv2.INTER_CUBIC)
    e = encoder.run(None, {"pixel_values": ((rgb - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).transpose(2, 0, 1)[None].astype(np.float32)})
    out = []
    for inside, outside in asked:
        p = (np.array(inside + outside, np.float32) - [x0, y0]) * [1024 / (x1 - x0), 1024 / (y1 - y0)]
        iou, m, _ = decoder.run(None, {
            "input_points": p[None, None].astype(np.float32), "input_labels": np.array([1] * len(inside) + [0] * len(outside), np.int64)[None, None],
            "input_boxes": np.zeros((1, 0, 4), np.float32), "image_embeddings.0": e[0], "image_embeddings.1": e[1], "image_embeddings.2": e[2]})
        full = np.zeros((H, W), bool)
        full[y0:y1, x0:x1] = cv2.resize(m[0, 0, int(np.argmax(iou[0, 0]))], (x1 - x0, y1 - y0), interpolation=cv2.INTER_CUBIC) > 0
        out.append(full)
    return out


def drawn(points):
    """A straight-edged shape, its edge soft by a pixel."""
    m = np.zeros((H * 4, W * 4), np.uint8)
    cv2.fillPoly(m, [np.round(np.array(points) * 4).astype(np.int32)], 255)
    return cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255


def whole(m, clicks):
    """The clicked pieces of a mask, without crumbs and pinholes."""
    m = cv2.medianBlur(m.astype(np.uint8), 3)
    _, lab = cv2.connectedComponents(m)
    return np.isin(lab, [lab[y, x] for x, y in clicks if lab[y, x]])


def soft(m, r=3):
    """A mask's edge laid along the painting's (a guided filter on its grey), then drawn in a little."""
    g = (im @ np.float32([0.3, 0.59, 0.11])) / 255
    m = m.astype(np.float32)
    mean = lambda q: cv2.blur(q, (2 * r + 1, 2 * r + 1))
    a = (mean(g * m) - mean(g) * mean(m)) / (mean(g * g) - mean(g) ** 2 + 1e-4)
    b = mean(m) - a * mean(g)
    return np.clip((mean(a) * g + mean(b) - 0.25) / 0.6, 0, 1) * cv2.GaussianBlur(cv2.dilate(m, np.ones((3, 3))), (0, 0), 0.8)


def carried(rgb, inner):
    """The colours of `inner` carried out to everywhere else, so that an edge never shows what lay beside it."""
    _, lab = cv2.distanceTransformWithLabels((~inner).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    colour = np.zeros((lab.max() + 1, 3), np.float32)
    colour[lab[inner]] = rgb[inner]
    far = cv2.GaussianBlur(colour[lab], (0, 0), 2)
    return np.where(inner[..., None], rgb, far)


thin = lambda m, r: cv2.erode(m.astype(np.uint8), np.ones((2 * r + 1, 2 * r + 1))) > 0
wide = lambda m, r: cv2.dilate(m.astype(np.uint8), np.ones((2 * r + 1, 2 * r + 1))) > 0

bell, arm = sam((700, 20, 1100, 440), [
    ([(865, 260), (862, 175), (858, 378), (780, 380), (940, 370)], [(830, 150), (980, 200), (720, 330), (1040, 90)]),
    ([(1028, 100), (1030, 320), (900, 142), (985, 140), (1000, 215)], [(865, 260), (1075, 200), (940, 210), (980, 90), (862, 175)])])
# The bell is gold, and the arm it hangs from nearly black.
gold = (im[..., 0] - im[..., 2] > 40) & (im[..., 1] > 0.38 * im[..., 0])
yy, xx = np.mgrid[:H, :W]
bell = whole(bell & ((yy > 172) | gold & (yy > 143)), [(865, 260)])
arm = whole(arm & ~bell, [(1028, 100)])
# The marquee's edges are straight enough to draw: its box, its ceiling and its pillar, then the shell on its top.
box = drawn([(1238.5, 216), (1241, 211), (1310, 175), (1500, 87), (1672, 4), (1700, -10), (1700, 330), (1652, 322), (1651, 700), (1653, 812), (1630, 815), (1553, 809), (1552, 706), (1561, 696), (1562, 398), (1555, 390), (1557, 362), (1551, 344), (1420, 377), (1300, 361), (1243.5, 353), (1241, 325), (1247.5, 319), (1247.5, 252), (1243, 248), (1242, 224)])
crown = drawn([(1322, 170), (1324, 158), (1333, 155), (1341, 139), (1341, 114), (1350, 99), (1365, 89), (1381, 88), (1371, 75), (1373, 62), (1381, 55), (1389, 57), (1387, 40), (1400, 16), (1411, 15), (1411, 8), (1422, 5), (1440, 8), (1450, 17), (1464, 18), (1472, 28), (1484, 21), (1500, 18), (1516, 22), (1526, 32), (1533, 49), (1544, 50), (1557, 44), (1568, 50), (1540, 75), (1400, 140)])
marquee = np.maximum(box, soft(crown > 0.5))

r, g, b = im[..., 0], im[..., 1], im[..., 2]
sky = cv2.medianBlur(((b / np.maximum(r, 1) > 0.36) & (r > 150) & (g < 45)).astype(np.uint8), 5)
_, lab = cv2.connectedComponents(sky)
sky = lab == lab[60, 700]
# Specks of paint in it are sky; so is what shows between the tower's legs.
_, lab, stats, _ = cv2.connectedComponentsWithStats((~sky).astype(np.uint8))
sky |= np.isin(lab, np.where(stats[:, cv2.CC_STAT_AREA] < 400)[0])
sky &= yy < 420

parts = {"bell": soft(bell), "arm": soft(arm), "marquee": marquee}
over = np.maximum.reduce(list(parts.values())) > 0.02
hole = wide(over, 4)
# Only the rim of what they hid is ever seen: that far in it is made of the wall round it, and beyond that it is a smear.
rim = hole & ~thin(hole, 44)
smear = cv2.inpaint(im.astype(np.uint8), hole.astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32)
smear = np.where(hole[..., None], cv2.GaussianBlur(smear, (0, 0), 6), im)
city = smear.copy()
for x0, y0, x1, y1 in ((640, 20, 1190, 520), (1130, 0, 1672, 900)):
    c = (slice(y0, y1), slice(x0, x1))
    city[c] = paint_in(smear[c], ~hole[c] & ~sky[c], rim[c], smear[c])
stands = soft(~sky, 2)
city = carried(city, thin(~sky, 2))


def write(name, rgb, alpha, size, quality):
    q = np.clip(rgb, 0, 255).astype(np.uint8)
    p = Image.fromarray(q if alpha is None else np.dstack([q, np.clip(alpha * 255, 0, 255).astype(np.uint8)]))
    if p.size != size:
        p = p.resize(size, Image.LANCZOS)
    to = os.path.join(client, "public/title", name + ".webp")
    os.makedirs(os.path.dirname(to), exist_ok=True)
    p.save(to, quality=quality, method=6, alpha_quality=70, exact=True)
    print(name, p.size, f"{os.path.getsize(to) / 1000:.1f} KB")


write("city", city, stands, (CITY_W, round(CITY_W * H / W)), 74)
bare = carried(im, thin(sky, 3))
write("sky", cv2.GaussianBlur(np.where(sky[..., None], im, bare), (0, 0), 1.2), None, (SKY_W, round(SKY_W * H / W)), 70)

# The three on one sheet: the bell lies in the empty corner beside the marquee's pillar, its arm under both.
x0, foot = 1232, 820
at = {"marquee": (x0, 0, W - x0, foot, 0, 0), "bell": (738, 140, 252, 270, 4, 392), "arm": (792, 42, 256, 296, 4, foot + 2)}
sheet, clear = np.zeros((foot + 300, W - x0, 3), np.float32), np.zeros((foot + 300, W - x0), np.float32)
for name, (x, y, w, h, u, v) in at.items():
    a = parts[name][y : y + h, x : x + w]
    c = carried(im, thin(parts[name] > 0.9, 1))[y : y + h, x : x + w]
    near = wide(a > 0.02, 8)
    s = sheet[v : v + h, u : u + w]
    s[near] = c[near]
    clear[v : v + h, u : u + w] = np.maximum(clear[v : v + h, u : u + w], a)
write("front", sheet, clear, (sheet.shape[1], sheet.shape[0]), 80)
rows = ", ".join(f"{k}: [{', '.join(map(str, v))}]" for k, v in at.items())
with open(os.path.join(client, "src/stage/title-cuts.gen.ts"), "w") as f:
    f.write(f"""// Generated by tools/title/cut.py: the pieces cut out of the title's painting. Do not edit.

/** The mirrored painting's size, whose pixels every number here is in. */
export const PAINTING = {{ w: {W}, h: {H} }} as const;
/** Each piece's place in the painting (left, top, width, height) and its corner on the sheet `front.webp`. */
export const CUTS = {{ {rows} }} as const;
export const SHEET = {{ w: {sheet.shape[1]}, h: {sheet.shape[0]} }} as const;
""")
