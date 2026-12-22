"""the positions to be played again: qset.pkl (tuned on) and qheld.pkl (kept away), from the scans"""
import pickle, random, sys
A = [a for f in sys.argv[2:] for a in pickle.load(open(f, 'rb'))]; r = random.Random(5); r.shuffle(A)
def sort(a):
    if a['kind'] == 'death' or a['seat'] == 1: return a['kind'] + str(a['seat'])
    l = a['line']; return 'easy' if all(x.split()[0] in ('heat', 'lock') for x in l) and sum(x.startswith('lock') for x in l) == 1 and len({x.split()[-1] for x in l}) == 1 else 'hard'
want = {'easy': 40, 'hard': 200, 'win1': 80, 'death0': 40, 'death1': 110}; got = {}; P = []
for a in A:
    k = sort(a); a['sort'] = k
    if got.get(k, 0) < want[k]: got[k] = got.get(k, 0) + 1; P.append(a)
pickle.dump(P, open(sys.argv[1], 'wb')); print(got)
