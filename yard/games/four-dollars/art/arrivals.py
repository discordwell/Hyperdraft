"""The pixel half of arrivals.ts: opens raw paintings, finds faces, cuts busts, reads where the light comes from.

  arrivals.py open  JOBS.json DWPOSE.onnx   each {key, file, turned, cut, raw, matte, face, wipe}: writes the PNG (and the clean
                                            cut-out of a figure or a thing) the finishing tool reads, prints what is seen in it (arrivals.ts Seen)
  arrivals.py faces CUTS.json               each {from, face, to}: a bust, head and shoulders, cut from a standing figure
  arrivals.py rooms JOBS.json               each {from, size, to}: a room at its size, as heavy as the folder's others
  arrivals.py stood JOBS.json DWPOSE.onnx   each {key, painting, reading, face}: where the light falls from in a finished figure,
                                            and where its face is on its canvas
  arrivals.py sheet FILES.json FOLDER       the finished pictures side by side, to look at
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageOps

SOLID = 40  # alpha: under it is the haze a cut-out leaves round a figure
PIECE = 0.0004  # of the figure's pixels: a smaller loose piece is a speck
SURE = 0.3
ROOM_QUALITY = 78
# A bust's face on its square, read off the painted busts: brows to chin is this share of the side, its middle this far down.
FACE_TALL, FACE_DOWN, CUT_AT = 0.235, 0.43, 0.9


def clean(im):
    """The figure alone: its solid pieces with their own soft edges, and nothing else."""
    from scipy import ndimage as ndi

    px = np.asarray(im.convert("RGBA")).copy()
    a = px[..., 3]
    lab, n = ndi.label(a > SOLID, np.ones((3, 3)))
    size = np.bincount(lab.ravel())[1:]
    keep = np.zeros(n + 1, bool)
    keep[1:] = size >= max(64, PIECE * size.sum())
    body = keep[lab]
    px[..., 3] = np.where(ndi.binary_dilation(body, iterations=2), a, 0)
    px[..., 3][px[..., 3] < 8] = 0
    px[..., 3][px[..., 3] >= 250] = 255
    return Image.fromarray(px), body, int(keep.sum()), int(size[~keep[1:]].sum())


def touches(body):
    """The sides of the frame the figure runs into for more than a stroke's width."""
    h, w = body.shape
    edge = {"left": body[:, :2].any(1), "top": body[:2].any(0), "right": body[:, -2:].any(1), "bottom": body[-2:].any(0)}
    return [k for k, v in edge.items() if v.sum() > (0.12 if k == "bottom" else 0.012) * w]


def look(net, im):
    """Which way a face looks; its bust's middle, its side, and how far across the face itself is, in the picture's pixels; and how large the head is, with how sure. None where no face is sure."""
    from draft import keypoints

    P, sure = keypoints(net, np.asarray(im))
    face = np.arange(23, 91)
    if sure[face].mean() < SURE or sure[0] < SURE:
        return None, None, None
    # The spread of all its marks: a turned or a tilted face changes that far less than its height or its width.
    marks = P[23:91]
    big = [float(np.sqrt(((marks - marks.mean(0)) ** 2).sum(1).mean())), float(sure[face].mean())]
    brows, jaw, nose = P[40:50], P[23:40], P[0]
    chin = P[31]
    brow = brows.mean(0)
    tall = float(np.hypot(*(chin - brow)))
    mid = (chin + brow) / 2
    wide = jaw[:, 0].max() - jaw[:, 0].min()
    off = (nose[0] - (jaw[:, 0].max() + jaw[:, 0].min()) / 2) / max(1.0, wide)
    way = "front" if abs(off) < 0.08 else "left" if off < 0 else "right"
    # A bust leaves room before the face it turns, and its shoulders fill the square: between the face and the neck.
    neck = (P[5] + P[6]) / 2 if min(sure[5], sure[6]) > SURE else mid
    side = tall / FACE_TALL
    x = 0.65 * mid[0] + 0.35 * min(max(neck[0], mid[0] - 0.4 * side), mid[0] + 0.4 * side)
    return way, [float(x), float(mid[1]), side, float(mid[0])], big


def open_(jobs, weights):
    import onnxruntime as ort

    net = None
    said = []
    for j in jobs:
        im = Image.open(j["file"])
        if j["turned"]:
            im = ImageOps.mirror(im)
        if not j["cut"]:
            im.convert("RGB").save(j["raw"], compress_level=1)
            said.append({"key": j["key"], "pieces": 0, "dropped": 0, "touches": [], "looks": None, "face": None, "big": None, "across": None})
            continue
        if j["wipe"] is not None:
            im = im.convert("RGBA")
            keep = Image.new("L", im.size, 255)
            for piece in j["wipe"]:
                ImageDraw.Draw(keep).polygon([tuple(p) for p in piece], fill=0)
            im.putalpha(ImageChops.multiply(im.getchannel("A"), keep))
        im, body, pieces, dropped = clean(im)
        im.save(j["raw"], compress_level=1)
        im.save(j["matte"], compress_level=1)
        way = face = big = None
        if j["key"].startswith(("char.", "person.")):
            net = net or ort.InferenceSession(weights, providers=["CPUExecutionProvider"])
            way, face, big = look(net, im)
        if j["face"] is not None:
            face = [v * im.width for v in j["face"]]
        across = np.where(body.any(0))[0]
        said.append({"key": j["key"], "pieces": pieces, "dropped": dropped, "touches": touches(body), "looks": way, "face": face, "big": big, "across": [int(across[0]), int(across[-1])]})
    print(json.dumps(said))


def faces(cuts):
    from scipy import ndimage as ndi

    for c in cuts:
        im = Image.open(c["from"]).convert("RGBA")
        x, y, side = c["face"][:3]
        n = min(640, round(side))
        box = (x - side / 2, y - FACE_DOWN * side, x + side / 2, y + (1 - FACE_DOWN) * side)
        out = im.transform((n * 2, n * 2), Image.EXTENT, box, Image.BICUBIC).resize((n, n), Image.LANCZOS)
        px = np.asarray(out).copy()
        px[round(CUT_AT * n) :, :, 3] = 0
        # A hand or a hat's feather that reaches into the square from outside it would float there: he alone stays.
        lab, _ = ndi.label(px[..., 3] > SOLID, np.ones((3, 3)))
        him = lab == np.bincount(lab.ravel())[1:].argmax() + 1
        px[..., 3] = np.where(ndi.binary_dilation(him, iterations=2), px[..., 3], 0)
        Image.fromarray(px).save(c["to"], "WEBP", quality=90, alpha_quality=100, method=6)


def light(im, reading):
    """Where the light falls from: how much brighter than what lies about it a point is, against which way it faces."""
    from scipy import ndimage as ndi

    from relief import about

    r = np.load(reading)
    x, y, s = about(im)
    n = r["n"].astype(np.float32)
    t = n.shape[1]
    ys, xs = np.mgrid[0:t, 0:t]
    px, py = x + (xs + 0.5) * s / t, y + (ys + 0.5) * s / t
    ok = (px >= 0) & (py >= 0) & (px < im.shape[1]) & (py < im.shape[0])
    q = np.zeros((t, t, 4), np.float32)
    q[ok] = im[py[ok].astype(int), px[ok].astype(int)]
    solid = ndi.binary_erosion(q[..., 3] > 0.95, iterations=2)
    w = solid.astype(np.float32)
    round_it = lambda v: v - ndi.gaussian_filter(v * w, 12) / (ndi.gaussian_filter(w, 12) + 1e-6)
    lum = round_it(np.log(q[..., :3] @ np.array([0.3, 0.59, 0.11], np.float32) + 0.03))[solid]
    N = np.stack([round_it(n[i])[solid] for i in range(3)], 1)
    good = np.abs(lum) < np.percentile(np.abs(lum), 85)
    right, up, _ = np.linalg.lstsq(N[good], lum[good], rcond=None)[0]
    # The painted set's own reads -0.45 to 0.12 across and 0.26 to 0.59 up.
    side = "the left" if right < -0.05 else "the right" if right > 0.15 else ""
    return ("above" + (", " + side if side else "")) if up > 0.12 else ("below" + (", " + side if side else ""))


def stood(jobs, weights):
    import onnxruntime as ort

    net = None
    said = []
    for j in jobs:
        im = Image.open(j["painting"]).convert("RGBA")
        net = net or ort.InferenceSession(weights, providers=["CPUExecutionProvider"])
        _, face, _ = look(net, im) if j["face"] else (None, None, None)
        head = None if face is None else [round(face[3] / im.width, 4), round(face[1] / im.height, 4), round(1.1 * FACE_TALL * face[2] / im.height, 4)]
        said.append({"key": j["key"], "light": light(np.asarray(im).astype(np.float32) / 255, j["reading"]), "head": head})
    print(json.dumps(said))


def rooms(jobs):
    for j in jobs:
        Image.open(j["from"]).convert("RGB").resize(j["size"], Image.LANCZOS).save(j["to"], "WEBP", quality=ROOM_QUALITY, method=6)


def sheet(files, to):
    kinds = {"rooms": [f for f in files if "/bg." in f or "/dayoff." in f], "faces": [f for f in files if "/bust." in f], "people": [f for f in files if "/char." in f or "/person." in f], "cards": [f for f in files if "/card." in f], "things": [f for f in files if "/relic." in f]}
    for name, some in kinds.items():
        if not some:
            continue
        ims = [Image.open(f).convert("RGBA") for f in some]
        h = {"rooms": 360, "faces": 240, "people": 460, "cards": 300, "things": 230}[name]
        ims = [i.resize((max(1, round(i.width * h / i.height)), h)) for i in ims]
        rows, row, w = [], [], 0
        for i in ims:
            if w + i.width > 1900 and row:
                rows.append(row)
                row, w = [], 0
            row.append(i)
            w += i.width
        rows.append(row)
        o = Image.new("RGB", (1900, h * len(rows)), (150, 150, 140))
        for y, r in enumerate(rows):
            x = 0
            for i in r:
                o.paste(i, (x, y * h), i)
                x += i.width
        o.save(os.path.join(to, f"{name}.png"))


if __name__ == "__main__":
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../packages/client/tools/relief"))
    what, jobs, *rest = sys.argv[1:]
    with open(jobs) as f:
        jobs = json.load(f)
    {"open": open_, "faces": faces, "stood": stood, "rooms": rooms, "sheet": sheet}[what](jobs, *rest)
