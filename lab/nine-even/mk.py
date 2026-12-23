"""mk.py OUT.pkl HARDROWS.. -- REGULARROWS..   the two fits (Hard with Regular as `like`; Regular by itself), kept for cand.py and pick.py"""
import sys, json, pickle, time
sys.argv, a = sys.argv[:1], sys.argv[1:]; sys.path.insert(0, '~/lab/nine-even')
import fit as F
G = F.game('$LEAD/reports/even/hearthstone.py'); out, a = a[0], a[1:]; k = a.index('--')
load = lambda ps: [r for p in ps for r in map(json.loads, open(p)) if 'err' not in r and r['w'] in (0, 1)]
H, R = load(a[:k]), load(a[k + 1:]); t = time.time(); reg = F.Fit(G, R, 'regular'); hard = F.Fit(G, H, 'hard', like=reg)
T, T2 = hard.draws(300, 1), reg.draws(150, 1)
import numpy as np
print(len(H), 'Hard rows,', len(R), 'Regular rows; worth of a change at Regular +-%.1f, +-%.1f; at Hard beyond it +-%.1f, +-%.1f' % (*[25 * x for x in reg.sd], *[25 * x for x in hard.sd]))
s = np.linalg.inv(hard.H).diagonal() ** .5; print('of what a change is worth at Regular holds at Hard: %.2f +-%.2f against all, %.2f +-%.2f against one' % (hard.raw[-2], 1.96 * s[-2], hard.raw[-1], 1.96 * s[-1]), f'{time.time() - t:.0f} s')
for f in (reg, hard): f.X = f.y = f.H = f.lift = None; f.like = f.G = None
hard.raw = None
pickle.dump((reg, hard, T, T2, sum(r['level'] == 'hard' for r in H)), open(out, 'wb'))
