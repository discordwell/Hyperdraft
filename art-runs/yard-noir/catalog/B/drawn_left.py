#!/usr/bin/env python3
"""Top-up 2: the drawn scale of a pose painted facing left, which finals.py drawn cannot fit (SIFT does not match a
figure turned the other way): the pose's final is flipped for the measurement only and matched against the idle's
and its right-facing twin's, with finals.py drawn's similarity fit. The art itself is never flipped.

usage: python3 -B drawn_left.py FINALS_DIR POSE.left ...
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
from skimage.feature import SIFT, match_descriptors
from skimage.measure import ransac
from skimage.transform import SimilarityTransform

d = Path(sys.argv[1])
def load(stem, flip=False):
    for ext in ("webp", "png"):
        p = d / f"{stem}.{ext}"
        if p.exists():
            im = Image.open(p).convert("RGBA")
            return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
def feats(im):
    a = np.asarray(im).astype(float)
    g = (a[..., :3] @ [0.299, 0.587, 0.114]) / 255
    g[a[..., 3] < 128] = 0.5
    s = SIFT(); s.detect_and_extract(g)
    inside = a[s.keypoints[:, 0].astype(int), s.keypoints[:, 1].astype(int), 3] > 200
    return s.keypoints[inside][:, ::-1], s.descriptors[inside]
def fit(a, b):
    k0, d0 = feats(a); k1, d1 = feats(b)
    m = match_descriptors(d0, d1, max_ratio=0.8, cross_check=True)
    fits = []
    for seed in range(15):
        model, inl = ransac((k0[m[:, 0]], k1[m[:, 1]]), SimilarityTransform, min_samples=3, residual_threshold=4, max_trials=3000, rng=seed)
        if model is not None: fits.append((int(inl.sum()), float(model.scale)))
    best = max(n for n, _ in fits); top = [s for n, s in fits if n >= 0.8 * best]
    return {"matches": len(m), "inliers": best, "ratio": round(float(np.median(top)), 3), "range": [round(min(top), 3), round(max(top), 3)]}
for pose in sys.argv[2:]:
    left = load(f"char.augie.{pose}", flip=True)
    twin = pose.replace(".left", "")
    print(json.dumps({"pose": pose, "vs idle": fit(load("char.augie.idle"), left), f"vs {twin}": fit(load(f"char.augie.{twin}"), left)}))
