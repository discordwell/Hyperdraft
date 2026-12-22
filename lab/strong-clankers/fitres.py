"""What the numbers in judge.json leave out: per deck, keep.<card> off its old number, and against each deck.   fitres.py FILE..."""
import sys, json, math; sys.path.insert(0, '~/wt/strong-clankers'); sys.path.insert(0, '~/wt/strong-clankers/scripts/table')
import clankers_learn as L
from src.engine import clankers_core as C
OLD = json.load(open('~/wt/strong-clankers/src/ai/clankers/judge.json'))
M = []
for f in sys.argv[1:]:
    for l in open(f):
        try: M.append(json.loads(l)[1:])
        except ValueError: pass
def fit(ms, lm=100., li=120.):
    rows = {d: [] for d in L.DECKS}
    for decks, dealt, won in ms:
        for i in (0, 1):
            foe = decks[1 - i]; row = {f'facing {foe}': 1.0, 'second': float(i)}; y = (won if i == 0 else 1 - won) - .5
            kept = [n for n, k in dealt[i] if k]
            for n, k in dealt[i]:
                row[f'dealt.{n}'] = row.get(f'dealt.{n}', 0) + 1
                if k:
                    y -= OLD.get(f'keep.{n}', 0) / 100
                    for x in (f'keep.{n}', f'keep.{n} against {foe}'): row[x] = row.get(x, 0) + 1
            row['no robot'] = float(not any(C.card(n).kind == C.CHASSIS and C.card(n).cost <= 3 for n in kept)); row['two alike'] = float(len(kept) - len(set(kept)))
            rows[decks[i]].append((row, y))
    out = {}
    for d in L.DECKS:
        # the main numbers are held at lm: scale the column
        k = math.sqrt(4 / lm); rs = [({n: v * (k if n.startswith('keep.') and ' against ' not in n else 1) for n, v in r.items()}, y) for r, y in rows[d]]
        for n, v in L.fitted(rs, 4.0, li).items():
            if n.startswith('keep.'): out[n] = 100 * v * (k if ' against ' not in n else 1)
    return out
def total(f): return {n: v + f[n.split(' against ')[0]] for n, v in f.items() if ' against ' in n}
def corr(x, y):
    mx, my = sum(x)/len(x), sum(y)/len(y); return sum((p-mx)*(q-my) for p, q in zip(x, y)) / math.sqrt(sum((p-mx)**2 for p in x) * sum((q-my)**2 for q in y))
print(len(M), 'matches')
a, b, w = fit(M[::2]), fit(M[1::2]), fit(M)
ks = [n for n in w if ' against ' in n]; km = [n for n in w if ' against ' not in n]
print('main off the old: r', round(corr([a.get(n,0) for n in km], [b.get(n,0) for n in km]), 2), '; against: r', round(corr([a.get(n,0) for n in ks], [b.get(n,0) for n in ks]), 2))
T = total(w)
print('main off the old:', '; '.join(f'{n[5:]} {w[n]:+.1f} (old {OLD.get(n,0):+.0f})' for n in sorted(km, key=lambda n: -abs(w[n]))[:16]))
flips = [(n, OLD.get(n.split(' against ')[0], 0), v) for n, v in T.items() if (OLD.get(n.split(' against ')[0], 0) < 0) != (OLD.get(n.split(' against ')[0], 0) + v < 0)]
print('kept now and not before, or the other way:', '; '.join(f'{n[5:]} {o:+.0f} -> {o+v:+.0f}' for n, o, v in sorted(flips, key=lambda x: -abs(x[2]))))
json.dump({n: round(v, 1) for n, v in T.items()}, open('/tmp/sc_against.json', 'w'))
