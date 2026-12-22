"""The relief of every painted person: public/relief/<file>.webp for each art-runs painting `char.*` and `person.*`.

A model that has seen many people (DAViD, Microsoft, MIT licence: github.com/microsoft/DAViD, multi-task-model-vitl16_384.onnx)
reads the depth and the surface normals of each painting; they are laid back over the painting's canvas as one small
picture of three grey tiles side by side: the normal's x, its y, and the depth. The stage (src/stage/standing.ts) lights
and turns the painting by it. Run it again for a new or changed painting; one that has its reading and its relief is kept.

    python3 -m venv venv && venv/bin/pip install onnxruntime numpy pillow scipy opencv-python-headless
    venv/bin/python relief.py <paintings folder> <readings folder> <public/relief> <model.onnx> [name ...]
"""
import glob
import os
import sys

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SCALE = 0.46  # of the painting's pixels
DEEP = 0.6  # the depth tile's whole range, as a share of the figure's height (standing.ts DEEP)
SIDE = 512  # what the model reads


def picture(path):
    return np.asarray(Image.open(path).convert("RGBA")).astype(np.float32) / 255


def about(im):
    """The square about the figure, on its painting's canvas: its left and top (which may lie outside), and its side."""
    ys, xs = np.where(im[..., 3] > 0.1)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    s = int(max(y1 - y0, x1 - x0) * 1.06)
    return x0 - (s - (x1 - x0)) // 2, y0 - (s - (y1 - y0)) // 2, s


def read(model, path, out):
    """What the model sees in one painting, on a square about the figure: depth and normals."""
    im = picture(path)
    a = im[..., 3:]
    rgb = im[..., :3] * a + 0.45 * (1 - a)
    x, y, s = about(im)
    square = np.full((s, s, 3), 0.45, np.float32)
    X0, Y0, X1, Y1 = max(x, 0), max(y, 0), min(x + s, im.shape[1]), min(y + s, im.shape[0])
    square[Y0 - y : Y1 - y, X0 - x : X1 - x] = rgb[Y0:Y1, X0:X1]
    small = cv2.resize(square, (SIDE, SIDE), interpolation=cv2.INTER_AREA)
    depth, normal, _ = model.run(None, {"input": small[..., ::-1].transpose(2, 0, 1)[None].astype(np.float32)})
    np.savez_compressed(out, d=depth[0].astype(np.float16), n=normal[0].astype(np.float16))


def spread(q, ok):
    """Values where `ok`, carried out to everywhere else from the nearest."""
    i = ndi.distance_transform_edt(~ok, return_distances=False, return_indices=True)
    return q[..., i[0], i[1]]


def relief(path, raw):
    """The depth (toward the viewer, in the painting's pixels) and the normals over the painting's canvas."""
    im = picture(path)
    H, W = im.shape[:2]
    r = np.load(raw)
    # Where the figure stands in this picture, and not where he stood when he was read: a painting that has come in is put
    # on another canvas, or at another size, and its reading still holds.
    x, y, s = about(im)
    up = lambda q: cv2.resize(q.astype(np.float32), (s, s), interpolation=cv2.INTER_CUBIC)
    D = np.zeros((H, W), np.float32)
    N = np.zeros((3, H, W), np.float32)
    N[2] = 1
    X0, Y0, X1, Y1 = max(x, 0), max(y, 0), min(x + s, W), min(y + s, H)
    cut, at = (slice(Y0 - y, Y1 - y), slice(X0 - x, X1 - x)), (slice(Y0, Y1), slice(X0, X1))
    D[at] = up(r["d"])[cut]
    for i in range(3):
        N[i][at] = up(r["n"][i])[cut]
    solid = im[..., 3] > 0.6
    rows = np.where(solid.any(1))[0]
    tall = rows[-1] - rows[0] + 1
    # The model's edge pixels mix the figure with the ground behind it: take the values just inside and carry them out.
    inner = cv2.erode(solid.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0
    thin = solid & ~(cv2.dilate(inner.astype(np.uint8), np.ones((11, 11))) > 0)
    keep = inner | thin
    D, N = spread(D, keep), spread(N, keep)
    N /= np.linalg.norm(N, axis=0) + 1e-6
    N[2] = np.maximum(N[2], 0.08)
    N /= np.linalg.norm(N, axis=0)
    # The depth's scale in the painting's pixels: the one whose slopes agree with the normals.
    b = cv2.GaussianBlur(D, (0, 0), 2)
    gx, gy = cv2.Sobel(b, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(b, cv2.CV_32F, 0, 1, ksize=3) / 8
    ok = keep & (N[2] > 0.5)
    ok &= np.hypot(gx, gy) < np.percentile(np.hypot(gx, gy)[ok], 85)
    k = (((N[0] / N[2]) * gx)[ok].sum() - ((N[1] / N[2]) * gy)[ok].sum()) / (gx**2 + gy**2)[ok].sum()
    z = -D * k
    # The camera the model sees stands low and near, which tips a standing figure back: the lean of the whole is taken
    # out, so he stands upright on his feet.
    v = z[keep]
    A = np.c_[np.where(keep)[0], np.ones(len(v))]
    c = np.linalg.lstsq(A, v, rcond=None)[0]
    for _ in range(4):
        off = np.abs(v - A @ c)
        near = off < np.percentile(off, 80)
        c = np.linalg.lstsq(A[near], v[near], rcond=None)[0]
    z -= np.arange(H)[:, None] * c[0] + c[1]
    return z - np.median(z[keep]), N, tall


def main():
    art, raws, out, weights, *only = sys.argv[1:]
    os.makedirs(raws, exist_ok=True)
    os.makedirs(out, exist_ok=True)
    model = None
    for f in sorted(glob.glob(f"{art}/char.*.webp") + glob.glob(f"{art}/person.*.webp")):
        name = os.path.basename(f)[:-5]
        raw, to = f"{raws}/{name}.npz", f"{out}/{name}.webp"
        if only and name not in only:
            continue
        if not os.path.exists(raw):
            if model is None:
                import onnxruntime

                model = onnxruntime.InferenceSession(weights, providers=["CPUExecutionProvider"])
            read(model, f, raw)
        if os.path.exists(to) and os.path.getmtime(to) > os.path.getmtime(raw) and not only:
            continue
        z, N, tall = relief(f, raw)
        H, W = z.shape
        tiles = [N[0] / 2 + 0.5, N[1] / 2 + 0.5, np.clip(0.5 + z / (DEEP * tall), 0, 1)]
        small = np.hstack([cv2.resize(t, (round(W * SCALE), round(H * SCALE)), interpolation=cv2.INTER_AREA) for t in tiles])
        Image.fromarray((small * 255 + 0.5).astype(np.uint8)).convert("RGB").save(to, quality=82, method=6)
        print(name, flush=True)


if __name__ == "__main__":
    main()
