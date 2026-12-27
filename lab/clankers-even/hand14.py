"""hand14.py SNAP N PROCS: what keeping each card in Bulwark's opening hand against Mirth is worth, a random part kept"""
import sys, os, json, random; from multiprocessing import Pool
snap, n, procs = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); R = os.path.expanduser('~/lab/clankers-even/cc/') + snap; sys.path.insert(0, R); sys.path.insert(0, R + '/scripts/table')
import clankers_learn as L
def one(k):
    ds = ('bulwark', 'mirth') if k % 2 else ('mirth', 'bulwark')
    class R2(random.Random):
        def choice(self, x): return self.ds.pop(0) if x is L.DECKS else super().choice(x)
    r = R2(k); r.ds = list(ds); old = L.random.Random; first = [True]
    def make(seed=None):
        if first[0]: first[0] = False; return r
        return old(seed)
    L.random = type('M', (), {'Random': staticmethod(make)})
    try: return L.opened((3_000_000 + k, NUM))
    finally: L.random = random
NUM = json.loads(L.FILE.read_text())
if __name__ == '__main__':
    with Pool(procs) as p: M = list(p.imap_unordered(one, range(n), chunksize=8))
    assert all(sorted(m[0]) == ['bulwark', 'mirth'] for m in M)
    rows = {d: [] for d in L.DECKS}; found = L.hand_numbers.__wrapped__(M) if hasattr(L.hand_numbers, '__wrapped__') else None
    for deck in ('bulwark', 'mirth'):
        foe = 'mirth' if deck == 'bulwark' else 'bulwark'; R3 = []
        for decks, dealt, won in M:
            i = decks.index(deck); row = {'facing': 1.0, 'second': float(i)}; kept = [a for a, y in dealt[i] if y]
            for a, y in dealt[i]:
                for q in (f'dealt.{a}', *((f'keep.{a}',) if y else ())): row[q] = row.get(q, 0.) + 1
            row['no robot'] = float(not any(L.C.card(a).kind == L.C.CHASSIS and L.C.card(a).cost <= 3 for a in kept)); row['two alike'] = float(len(kept) - len(set(kept)))
            R3.append((row, (won if i == 0 else 1 - won) - .5))
        f = {a[5:]: 100 * v for a, v in L.fitted(R3).items() if a.startswith('keep.')}
        print(deck, len(R3), round(sum(y for _, y in R3) / len(R3) + .5, 3), '; '.join(f"{a} {v:+.1f} (now {NUM.get('keep.' + a, 0) + NUM.get(f'keep.{a} against {foe}', 0):+.1f})" for a, v in sorted(f.items(), key=lambda x: -x[1])), flush=True)
