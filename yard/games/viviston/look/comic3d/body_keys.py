# The first body's outline as plain numbers, for Blender's own python, which has no skimage (mesh/a-keys.npy: body_a.py writes it).
import numpy as np, os
X = np.linspace(-52, 51.4, 400); T, B, W, N, NB = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mesh/a-keys.npy'))
def flank(x, z):
    t, b, w, n, nb = (float(np.interp(x, X, q)) for q in (T, B, W, N, NB)); zc, h = (t+b)/2, (t-b)/2; q = min(abs(z-zc)/h, .999); k = n if z > zc else nb; return w*(1-q**k)**(1/k)
