"""Cuts the figures out of a sheet: python3 cut.py s1 [names left to right, else the sheet's]. Writes cut/whole/<id>.png, on nothing, close cut.
The ground is one flat colour and every figure is closed by an ink line, so what is ground is found by filling from the edge, and in every
closed gap that has the ground's colour. The rim is taken out of the ground's colour: it is ink and air, nothing between."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

C = Path(__file__).resolve().parent
sys.path.insert(0, str(C / "orders"))
from crew import SHEETS

def cut(sheet, who, tol=26, least=5):
    a = np.asarray(Image.open(C / "sheets" / f"{sheet}.png").convert("RGB")).astype(float)
    h, w, _ = a.shape
    rim = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    ground = np.median(rim, 0)
    # The wash of a sheet may go a little lighter or darker from one side to the other.
    far = np.abs(a - ground).max(2)
    like = far < tol
    lab, n = nd.label(like)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); edge = edge[edge > 0]
    out = np.isin(lab, edge)
    # Closed gaps: large enough, and of the ground's own colour in the middle of them.
    size = nd.sum(like, lab, range(1, n + 1)); gaps = []
    for i in np.flatnonzero(size >= least) + 1:
        if i in edge: continue
        m = lab == i; mid = np.median(a[m], 0)
        if np.abs(mid - ground).max() < 22: out |= m; gaps.append((int(size[i - 1]), *[int(v) for v in nd.center_of_mass(m)][::-1]))
    # The ground is far more turquoise than anything on a figure: that finds what is left of it in curls and in narrow gaps.
    turq = lambda q: np.minimum(q[..., 1], q[..., 2]) - q[..., 0]
    full = float(turq(ground)); share = np.clip(turq(a) / full, 0, 1)
    out |= (share > 0.58) & (a[..., 1] > 185)
    solid = ~out
    # The rim: as much of a dot is air as it has of the ground's turquoise; ink has none.
    near = nd.binary_dilation(out, iterations=2) & solid
    pale = nd.binary_dilation(out, iterations=9) & solid & (a.mean(2) > 150) & (share > 0.13) & (a[..., 1] > a[..., 2] - 6)
    alpha = np.where(solid, 1.0, 0.0); rim = near | pale
    alpha[rim] = np.clip((1 - share[rim]) * 1.06, 0, 1)
    q = np.maximum(alpha, 0.12)[..., None]
    b = np.where(rim[..., None], np.clip((a - (1 - q) * ground) / q, 0, 255), a)
    alpha[pale] = np.clip(1.08 - 1.45 * share[pale], 0, 1)
    # No turquoise is left in the rim, in no dot of it.
    for c in (1, 2): b[..., c] = np.where(rim, np.minimum(b[..., c], b[..., 0] + 2), b[..., c])
    # What hangs together is one figure; small loose pieces go to the nearest, and crumbs go.
    lab, n = nd.label(alpha > 0.3, np.ones((3, 3))); size = nd.sum(alpha > 0.3, lab, range(1, n + 1)); box = nd.find_objects(lab)
    big = sorted(np.argsort(size)[::-1][: len(who)] + 1, key=lambda i: box[i - 1][1].start + box[i - 1][1].stop)
    dist = {i: nd.distance_transform_edt(lab != i) for i in big}
    (C / "cut/whole").mkdir(parents=True, exist_ok=True); told = []
    for i, name in zip(big, who):
        mine = lab == i
        for j in np.flatnonzero(size >= 30) + 1:
            if j in big: continue
            m = lab == j; near_by = {k: dist[k][m].min() for k in big}
            if min(near_by, key=near_by.get) == i and near_by[i] < 60: mine |= m; told.append((name, "loose", int(size[j - 1]), round(float(near_by[i]))))
        mask = nd.binary_dilation(mine, iterations=2)
        rgba = np.dstack([b, np.where(mask, alpha, 0) * 255]).round().astype(np.uint8)
        im = Image.fromarray(rgba, "RGBA"); bb = Image.fromarray(((rgba[..., 3] > 60) * 255).astype(np.uint8)).getbbox()
        bb = (max(0, bb[0] - 2), max(0, bb[1] - 2), min(w, bb[2] + 2), min(h, bb[3] + 2)); im = im.crop(bb); im.save(C / "cut/whole" / f"{name}.png")
        told.append((name, im.size, "touches an edge" if bb[0] < 3 or bb[1] < 3 or bb[2] > w - 3 or bb[3] > h - 3 else ""))
    print(sheet, "ground", ground.astype(int), "gaps", len(gaps), [g for g in gaps if g[0] > 60], *told, sep="\n  ")

if __name__ == "__main__":
    for s in sys.argv[1:]: cut(s, SHEETS[s])
