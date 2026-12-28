# The fold as it moves: every step of the skin and the arms. python3 anim.py N -> mesh/anim/NN.npz
import sys, os; from multiprocessing import Pool; import numpy as np; from body_b import *
N = int(sys.argv[1]) if len(sys.argv) > 1 else 36; e = lambda t: (lambda t: t*t*(3-2*t))(min(1, max(0, t)))
def state(u):
    """how far each length of the skin is up (from her tail on) and each arm (from the bow), at the moment u of the whole, 0 to 1"""
    return [e((u-.085*(6-k))/.30) for k in range(7)], [min(1, max(0, (u-.075*(i+1)-.10)/.50)) for i in range(5)]
def step(n):
    H, A = state(n/(N-1)); H = [0 if q < .01 else 1 if q > .985 else q for q in H]; F = skin(.36, H).mesh(.5); G = furled(.28, [k for k, q in enumerate(H) if q >= 1]).mesh(.4); parts = {'skin': F, 'furled': G}
    for i, t in enumerate(A): parts[f'arm{i}'] = crane(**pose(i, f'rise{10*t:.3f}'), h=.2)
    os.makedirs(f'{HERE}/mesh/anim', exist_ok=True); save(f'{HERE}/mesh/anim/{n:02d}.npz', parts); return n
if __name__ == '__main__':
    with Pool(4) as p:
        for n in p.imap_unordered(step, range(N)): pass
    print('steps', N)
