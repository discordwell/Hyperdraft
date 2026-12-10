"""Lay every picture on one mid-grey sheet, with numpy inside Blender (no other install).

Rows: the miner and the beast at full size; the boss; the card and every figure
shrunk to 96 px tall; the ground; the ground with figures stood on it at its scale.
"""
import json
import os

import bpy
import numpy as np

GREY = np.array([0.5, 0.5, 0.5, 1.0])
GAP = 24


def load(path):
    im = bpy.data.images.load(path, check_existing=False)
    w, h = im.size
    a = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[::-1]  # top row first
    bpy.data.images.remove(im)
    return a


def save(a, path):
    h, w = a.shape[:2]
    im = bpy.data.images.new("sheet", w, h, alpha=True)
    im.pixels.foreach_set(np.ascontiguousarray(a[::-1]).ravel())
    im.filepath_raw = path
    im.file_format = "PNG"
    im.save()
    bpy.data.images.remove(im)


def _weights(n_in, n_out):
    """Area weights: output i averages input span [i*s, (i+1)*s)."""
    s = n_in / n_out
    W = np.zeros((n_out, n_in), dtype=np.float32)
    for i in range(n_out):
        a, b = i * s, (i + 1) * s
        for j in range(int(a), min(n_in, int(np.ceil(b)))):
            W[i, j] = min(b, j + 1) - max(a, j)
        W[i] /= W[i].sum()
    return W


def resize(a, w, h):
    pre = a.copy()
    pre[..., :3] *= pre[..., 3:4]  # premultiply so edges do not darken
    Wy, Wx = _weights(a.shape[0], h), _weights(a.shape[1], w)
    out = np.einsum("ij,jkc->ikc", Wy, pre)
    out = np.einsum("kj,ijc->ikc", Wx, out)
    al = out[..., 3:4]
    out[..., :3] = np.where(al > 1e-6, out[..., :3] / np.maximum(al, 1e-6), 0)
    return out


def paste(canvas, img, x, y):
    h, w = img.shape[:2]
    region = canvas[y:y + h, x:x + w]
    al = img[..., 3:4]
    region[..., :3] = img[..., :3] * al + region[..., :3] * (1 - al)


def build(pic_dir, out_path, shots):
    pics = {s["name"]: load(os.path.join(pic_dir, s["name"] + ".png")) for s in shots}
    meta = {s["name"]: json.load(open(os.path.join(pic_dir, s["name"] + ".json"))) for s in shots}
    figures = [s["name"] for s in shots if s["name"] not in ("ground", "card")]
    small_figs = [n for n in figures if not n.startswith("boss")]
    bosses = [n for n in figures if n.startswith("boss")]

    rows = []
    rows.append([pics[n] for n in small_figs])
    rows.append([pics[n] for n in bosses])
    tiny = [resize(pics[n], max(1, round(pics[n].shape[1] * 96 / pics[n].shape[0])), 96) for n in figures]
    rows.append([pics["card"]] + tiny)
    rows.append([pics["ground"]])
    rows.append([stage(pics, meta)])

    width = max(sum(im.shape[1] for im in r) + GAP * (len(r) + 1) for r in rows)
    height = sum(max(im.shape[0] for im in r) for r in rows) + GAP * (len(rows) + 1)
    canvas = np.tile(GREY, (height, width, 1)).astype(np.float32)
    y = GAP
    for r in rows:
        rh = max(im.shape[0] for im in r)
        x = GAP
        for im in r:
            paste(canvas, im, x, y + rh - im.shape[0])  # stand on the row's baseline
            x += im.shape[1] + GAP
        y += rh + GAP
    save(canvas, out_path)
    print(f"[sheet] {out_path} {width}x{height}")


def stage(pics, meta):
    """The ground with the cast stood on it, each scaled to the ground's voxels."""
    g = pics["ground"].copy()
    gm = meta["ground"]
    gx, gy = gm["foot"]  # pixel of the ground's world origin
    for name, at in (("miner_idle", -110), ("beast_lunge", 40), ("boss_idle", 140)):
        if name not in pics:
            continue
        m = meta[name]
        k = gm["ppv"] / m["ppv"]
        im = resize(pics[name], round(pics[name].shape[1] * k), round(pics[name].shape[0] * k))
        fx, fy = m["foot"][0] * k, m["foot"][1] * k
        x, y = round(gx + at * gm["ppv"] - fx), round(gy - fy)
        h, w = im.shape[:2]
        x0, y0 = max(0, x), max(0, y)
        x1, y1 = min(g.shape[1], x + w), min(g.shape[0], y + h)
        if x1 > x0 and y1 > y0:
            paste(g, im[y0 - y:y1 - y, x0 - x:x1 - x], x0, y0)
    return g
