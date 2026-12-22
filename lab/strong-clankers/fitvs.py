"""What keeping a card is worth against one deck, from hands*.jsonl.   fitvs.py FILE...   Writes /tmp/sc_vs.json"""
import sys, json, math; sys.path.insert(0, '~/wt/strong-clankers'); sys.path.insert(0, '~/wt/strong-clankers/scripts/table')
import clankers_learn as L
M = []
for f in sys.argv[1:]:
    for l in open(f):
        try: M.append(json.loads(l)[1:])
        except ValueError: pass
print(len(M), 'matches')
def inter(ms): return {n: v for d in L.hand_numbers([(tuple(a), b, c) for a, b, c in ms]).values() for n, v in d.items()}
A, B, W = inter(M[::2]), inter(M[1::2]), inter(M)
for what in (' against ', ''):
    ks = [n for n in W if (what in n if what else ' against ' not in n)]
    x, y = [A.get(n, 0) for n in ks], [B.get(n, 0) for n in ks]; mx, my = sum(x)/len(x), sum(y)/len(y)
    c = sum((p-mx)*(q-my) for p, q in zip(x, y)) / math.sqrt(sum((p-mx)**2 for p in x) * sum((q-my)**2 for q in y))
    print(what or 'main', len(ks), 'numbers, half against half: r', round(c, 2), 'sd', round((sum(v*v for v in (W[n] for n in ks))/len(ks))**.5, 1))
old = json.load(open('~/wt/strong-clankers/src/ai/clankers/judge.json'))
ks = [n for n in W if ' against ' not in n]
print('main new v old:', ' '.join(f'{n[5:]} {W[n]:+.0f}/{old.get(n, 0):+.0f}' for n in sorted(ks, key=lambda n: -W[n])))
print('against:', '; '.join(f'{n[5:]} {W[n]:+.0f}' for n in sorted((n for n in W if ' against ' in n), key=lambda n: -abs(W[n]))[:50]))
json.dump(W, open('/tmp/sc_vs.json', 'w'))
