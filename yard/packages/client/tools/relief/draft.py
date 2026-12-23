"""A first cut of each pose, made by itself: src/stage/cast/<id>.json, to look at (`bodies.py --cuts`) and mend by hand.

A model that finds people's joints (DWPose, github.com/IDEA-Research/DWPose, Apache 2.0, dw-ll_ucoco_384.onnx) reads the
painting: shoulders, elbows, wrists, fingers, hips, face. From those come the joints, and the clicks that cut out his head
and his arms; the depth says which arm is behind him. What he holds and a coat hung over his shoulders are yours to add.

    venv/bin/python draft.py <paintings> <readings of relief.py> <dw-ll_ucoco_384.onnx> <id | char.<id>.<pose> | person.<id>> ...

A pose that has its cuts already is left alone unless it is named whole.
"""
import glob
import json
import os
import sys

import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image

from bodies import CAST
from relief import relief

SURE = 0.3
# The model's numbers: the right arm is his own right (A, nearer the left edge when he faces us), the left is B.
BODY = {"A": (6, 8, 10, 112), "B": (5, 7, 9, 91)}


def keypoints(net, im):
    """Where the model finds his 133 points in the painting, and how sure it is of each."""
    a = im.astype(np.float32)
    al = a[..., 3:] / 255
    rgb = a[..., :3] * al + 128 * (1 - al)
    ys, xs = np.where(al[..., 0] > 0.4)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    h = max(y1 - y0, (x1 - x0) * 4 / 3) * 1.2
    k = 384 / h
    M = np.array([[k, 0, 144 - (x0 + x1) / 2 * k], [0, k, 192 - (y0 + y1) / 2 * k]], np.float32)
    q = cv2.warpAffine(rgb, M, (288, 384), borderValue=(128, 128, 128))
    t = ((q - [123.675, 116.28, 103.53]) / [58.395, 57.12, 57.375]).transpose(2, 0, 1)[None].astype(np.float32)
    sx, sy = net.run(None, {net.get_inputs()[0].name: t})
    P = np.c_[(sx[0].argmax(1) / 2 - M[0, 2]) / k, (sy[0].argmax(1) / 2 - M[1, 2]) / k]
    return P, np.minimum(sx[0].max(1), sy[0].max(1))


def ints(p):
    return [int(round(float(p[0]))), int(round(float(p[1])))]


def draft(net, name, art, readings):
    im = np.asarray(Image.open(os.path.join(art, name + ".webp")).convert("RGBA"))
    P, sure = keypoints(net, im)
    solid = im[..., 3] > 120
    H, W = solid.shape
    z, _, tall = relief(os.path.join(art, name + ".webp"), os.path.join(readings, name + ".npz"))
    on = lambda p: 0 <= p[0] < W and 0 <= p[1] < H and solid[int(p[1]), int(p[0])]
    clicks = lambda ps: [ints(p) for p in ps if on(p)]

    mid = (P[5] + P[6]) / 2
    hip = (P[11] + P[12]) / 2
    chin = P[31] if sure[31] > SURE else P[0] + (P[0] - (P[1] + P[2]) / 2) * 1.3
    neck = mid + 0.4 * (chin - mid)
    face = P[23:91][sure[23:91] > SURE]
    face = face if len(face) > 20 else P[:5]
    eyes = (P[1] + P[2]) / 2
    size = max(0.05 * tall, float(np.hypot(*(eyes - chin))))
    chest = (hip + neck) / 2
    middle = face.mean(0)
    # The top of his head or his hat: from between his eyes and his ears, away from his neck, as far as he goes.
    skull = P[1:5][sure[1:5] > SURE]
    skull = skull.mean(0) if len(skull) else eyes
    up = (skull - neck) / (np.hypot(*(skull - neck)) + 1e-6)
    crown = skull
    for s in np.arange(0, 0.2 * tall, 2):
        if on(skull + up * s):
            crown = skull + up * s

    parts, arms, joints = {}, {}, {"hip": ints(hip), "chest": ints(chest), "neck": ints(neck), "crown": ints(crown)}
    head = {"in": clicks([middle, eyes, P[0], (P[0] + chin) / 2]), "out": clicks([mid, chest, P[5], P[6]]), "near": int(0.125 * tall)}
    if np.hypot(*(crown - skull)) > 0.5 * size:
        head["more"] = [{"in": clicks([skull * (1 - s) + crown * s for s in (0.5, 0.85)]), "out": clicks([P[0], mid])}]
    for side, (sh, el, wr, at) in BODY.items():
        hand, ok = P[at : at + 21], sure[at : at + 21] > SURE
        S, E, R = P[sh], P[el], P[wr]
        palm = hand[[0, 5, 9, 13, 17]].mean(0) if ok.sum() > 8 else R + (R - E) * 0.18
        tip = hand[[8, 12, 16, 20]].mean(0) if ok.sum() > 8 else R + (R - E) * 0.35
        joints[side] = [ints(S), ints(E), ints(R), ints(tip)]
        if min(sure[el], sure[wr]) < SURE or np.hypot(*(R - S)) + np.hypot(*(R - E)) < 0.06 * tall:
            continue
        sleeve = clicks([S * 0.55 + E * 0.45, E * 0.75 + S * 0.25, E * 0.6 + R * 0.4, E * 0.3 + R * 0.7])
        c = {"in": sleeve, "out": clicks([chest, hip, middle, palm]), "near": int(0.075 * tall)}
        fist = clicks([palm, (palm + tip) / 2])
        if fist:
            c["more"] = [{"in": fist, "out": clicks([E * 0.5 + R * 0.5, chest])}]
        if not (sleeve or fist):
            continue
        # Behind him or before him: his forearm's depth against his chest's.
        deep = np.median([z[int(p[1]), int(p[0])] for p in (sleeve[1:] + fist) or sleeve])
        trunk = np.median([z[int(p[1]), int(p[0])] for p in clicks([chest, (chest + hip) / 2, mid]) or [ints(chest)]])
        arms["arm" + side] = (deep - trunk, c)
    # Two trouser legs that stand apart are his to walk on (his rest only: he walks in it).
    legs = {}
    if name.endswith(".idle") and min(sure[11:17]) > SURE and not on((P[15] + P[16]) / 2):
        for side, (hp, kn, an) in {"A": (12, 14, 16), "B": (11, 13, 15)}.items():
            top, knee, foot = P[hp], P[kn], P[an]
            joints["leg" + side] = [ints(top), ints(knee), ints(foot)]
            knee2, foot2 = (P[13], P[15]) if side == "A" else (P[14], P[16])
            shoe = P[20:23].mean(0) if side == "A" else P[17:20].mean(0)
            legs["leg" + side] = {"in": clicks([knee, (knee + foot) / 2, foot, top * 0.3 + knee * 0.7]), "more": [{"in": clicks([shoe, (shoe + foot) / 2]), "out": clicks([knee])}], "out": clicks([knee2, (knee2 + foot2) / 2]), "near": int(0.075 * tall)}
    order = sorted(arms, key=lambda a: -arms[a][0])
    for a in order:
        if arms[a][0] > -0.05 * tall:
            parts[a] = arms[a][1]
    parts["head"] = head
    parts.update(legs)
    behind = [a for a in order if a not in parts]
    if behind:
        parts["body"] = {}
        for a in behind:
            parts[a] = arms[a][1]
    return {"parts": parts, "joints": joints}


def write(path, poses):
    """One part and one line of joints to a line, so a person can read it and mend it."""
    out = []
    for pose, v in poses.items():
        parts = ",\n      ".join(f"{json.dumps(k)}: {json.dumps(c)}" for k, c in v["parts"].items())
        rest = ",\n    ".join(f"{json.dumps(k)}: {json.dumps(c)}" for k, c in v.items() if k != "parts")
        out.append(f'  {json.dumps(pose)}: {{\n    "parts": {{\n      {parts}\n    }},\n    {rest}\n  }}')
    with open(path, "w") as f:
        f.write("{\n" + ",\n".join(out) + "\n}\n")


def main():
    art, readings, weights, *names = sys.argv[1:]
    o = ort.SessionOptions()
    o.intra_op_num_threads = 4
    net = ort.InferenceSession(weights, o)
    for n in names:
        whole = n.startswith(("char.", "person."))
        files = [n] if whole else [os.path.basename(f)[:-5] for p in (f"char.{n}.*.webp", f"person.{n}.webp") for f in sorted(glob.glob(os.path.join(art, p)))]
        for name in files:
            kind, who, *rest = name.split(".")
            pose = ".".join(rest) or "stands"
            path = os.path.join(CAST, who + ".json")
            poses = json.load(open(path)) if os.path.exists(path) else {}
            if pose in poses and not whole:
                continue
            poses[pose] = draft(net, name, art, readings)
            os.makedirs(CAST, exist_ok=True)
            write(path, poses)
            print(name, *poses[pose]["parts"], flush=True)


if __name__ == "__main__":
    main()
