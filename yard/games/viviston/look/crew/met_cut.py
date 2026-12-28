"""Cuts those met in signals out of their sheets, each into the canvas of the picture before, dot on dot: look/art/NAME.ink.webp.
python3 met_cut.py [try]   (try: only shots/met.png, old beside new)"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
C = Path(__file__).resolve().parent; ART = C.parent / "battle/yard/games/viviston/look/art"
def free(sheet):
    a = np.asarray(Image.open(C / "sheets" / f"{sheet}.png").convert("RGB")).astype(float)
    ground = np.median(np.concatenate([a[:5].reshape(-1, 3), a[:, -5:].reshape(-1, 3)]), 0); lab, _ = nd.label(np.abs(a - ground).max(2) < 26)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); out = np.isin(lab, edge[edge > 0])
    turq = lambda q: np.minimum(q[..., 1], q[..., 2]) - q[..., 0]
    share = np.clip(turq(a) / float(turq(ground)), 0, 1); out |= (share > 0.58) & (a[..., 1] > 185); solid = ~out
    near = nd.binary_dilation(out, iterations=2) & solid; pale = nd.binary_dilation(out, iterations=9) & solid & (a.mean(2) > 150) & (share > 0.13) & (a[..., 1] > a[..., 2] - 6)
    rim = near | pale; alpha = np.where(solid, 1.0, 0.0); alpha[near] = np.clip((1 - share[near]) * 1.06, 0, 1); alpha[pale] = np.clip(1.08 - 1.45 * share[pale], 0, 1)
    q = np.maximum(alpha, 0.12)[..., None]; b = np.where(rim[..., None], np.clip((a - (1 - q) * ground) / q, 0, 255), a)
    for c in (1, 2): b[..., c] = np.where(rim, np.minimum(b[..., c], b[..., 0] + 2), b[..., c])
    return b, alpha
def box(m): ys, xs = np.where(m); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
shown = []
for sheet, all_ in json.loads((C / "met-places.json").read_text()).items():
    if not (C / "sheets" / f"{sheet}.png").exists(): continue
    b, alpha = free(sheet); H, W = alpha.shape; f = W / 1536; lab, n = nd.label(alpha > 0.3, np.ones((3, 3))); size = nd.sum(alpha > 0.3, lab, range(1, n + 1)); mid = nd.center_of_mass(alpha > 0.3, lab, range(1, n + 1))
    olds = {w: Image.open(ART / f"{w}.webp").convert("RGBA") for w, *_ in all_}
    def whose(cy, cx):
        def far(p): w, x, y, k = p; i = olds[w]; return max(x * f - cx, cx - (x + i.width * k) * f, 0) + max(y * f - cy, cy - (y + i.height * k) * f, 0) + 1e-3 * (abs(cx - (x + i.width * k / 2) * f) + abs(cy - (y + i.height * k / 2) * f))
        return min(all_, key=far)[0]
    of = [whose(*m) if s >= 25 else None for m, s in zip(mid, size)]
    for w, x, y, k in all_:
        o = olds[w]; mine = np.isin(lab, [i + 1 for i, q in enumerate(of) if q == w]); mine = nd.binary_dilation(mine, iterations=2)
        im = Image.fromarray(np.dstack([b, np.where(mine, alpha, 0) * 255]).round().astype(np.uint8), "RGBA")
        now = box(mine & (alpha > 0.3)); was = box(np.asarray(o)[..., 3] > 90); want = [(x + was[0] * k) * f, (y + was[1] * k) * f, (x + was[2] * k) * f, (y + was[3] * k) * f]
        if w == "court-child":
            # Each of the three, and the hand, into its own place, standing on the lower edge (PAINTED in look/calls/school.ts).
            s = 1.23 / f; new = Image.new("RGBA", o.size); ids = [i + 1 for i, q in enumerate(of) if q == w and size[i] > 2000]; ids.sort(key=lambda i: mid[i - 1][1])
            for i, (left, wide) in zip(ids, [(4, 258), (266, 267), (537, 295), (836, 108)], strict=True):
                m = nd.binary_dilation(lab == i, iterations=2); X0, Y0, X1, Y1 = box(m & (alpha > 0.3)); one = Image.fromarray(np.dstack([b, np.where(m, alpha, 0) * 255]).round().astype(np.uint8), "RGBA").crop((X0, Y0, X1, Y1))
                one = one.resize((round(one.width * s), round(one.height * s)), Image.LANCZOS); new.paste(one, (round(left + wide / 2 - one.width / 2), o.height - one.height), one); print("  child", left, wide, one.size)
            im = new; im.save(C / "cut" / f"{w}.png"); shown.append((w, o, im))
            if len(sys.argv) < 2: subprocess.run(["cwebp", "-quiet", "-q", "86", str(C / "cut" / f"{w}.png"), "-o", str(ART / f"{w}.ink.webp")], check=True)
            continue
        if w == "captain-beaten": s = (o.height - 4) / (now[3] - now[1]); dx = now[0] - was[0] / s; dy = now[1] - 2 / s   # all of him, held by his fingertip
        else: s = (was[2] - was[0]) / (now[2] - now[0]); dx = now[0] - was[0] / s; dy = (now[3] - was[3] / s) if w.startswith("whole-") else (now[1] + now[3]) / 2 - (was[1] + was[3]) / 2 / s
        print(w, "is", [int(v) for v in now], "wanted", [round(v) for v in want], "scale", round(s, 3), round(1 / k / f, 3))
        im = im.transform(o.size, Image.AFFINE, (1 / s, 0, dx, 0, 1 / s, dy), Image.BICUBIC) if s > 0.95 else im.resize((round(W * s), round(H * s)), Image.LANCZOS).transform(o.size, Image.AFFINE, (1, 0, dx * s, 0, 1, dy * s), Image.BICUBIC)
        im.save(C / "cut" / f"{w}.png"); shown.append((w, o, im))
        if len(sys.argv) < 2: subprocess.run(["cwebp", "-quiet", "-q", "86", str(C / "cut" / f"{w}.png"), "-o", str(ART / f"{w}.ink.webp")], check=True)
if len(sys.argv) < 2:
    # The two of them who come back have a small round face in the strip as well: the window over their picture (COME_BACK in look/people.ts).
    for face, of_, (x, y, wide) in (("armBack", "whole-dock-master", (0.415, 0.2, 0.44)), ("blanketBack", "who-sentry", (0.417, 0.145, 0.31))):
        im = Image.open(C / "cut" / f"{of_}.png"); had = Image.open(ART / f"face-{face}.webp"); W = im.width; r = wide * W / 2; g = Image.new("RGBA", im.size, (201, 184, 196, 255) if face == "armBack" else (233, 214, 178, 255)); g.alpha_composite(im)
        g.convert("RGB").crop((round(x * W - r), round(y * W - r), round(x * W + r), round(y * W + r))).resize(had.size, Image.LANCZOS).save(C / "cut" / f"face-{face}.png"); subprocess.run(["cwebp", "-quiet", "-q", "86", str(C / "cut" / f"face-{face}.png"), "-o", str(ART / f"face-{face}.ink.webp")], check=True); print(face, had.size)
s = Image.new("RGB", (2000, 1500), (190, 170, 160)); X = Y = 0
for w, o, im in shown:
    for q in (o, im):
        q = q.copy(); q.thumbnail((330, 360)); 
        if X + 335 > 2000: X = 0; Y += 370
        s.paste(q, (X, Y), q); X += 335
s.save(C / "shots/met.png")
