#!/usr/bin/env python3
# proof.py NAME ...: how much lighter each skin was than in the older picture (L of the eye, 0 to 100), and is now
import sys; import numpy as np; from PIL import Image; from scipy import ndimage as nd
import back as K
for n in sys.argv[1:]:
    a, A, B = K.read(n); N = Image.open(a).convert('RGBA'); P, L = K.paints(A, B); P = [p for p in P if p['n'] >= 40]
    b, w, l = (K.lab(np.asarray(i).astype(float)[..., :3])[..., 0] for i in (B, N, A)); rows = []
    for j, p in enumerate(P):
        if not K.goes(n, j, p) or p['n'] < 150: continue
        m = nd.binary_closing(p['m'], iterations=2) & (np.asarray(A)[..., 3] > 200); rows.append((p['n'], round(float((l[m] - b[m]).mean()), 1), round(float((w[m] - b[m]).mean()), 1)))
    rows.sort(reverse=True); print(n, ' '.join(f'{x:+}>{y:+}' for _, x, y in rows[:4]), flush=True)
