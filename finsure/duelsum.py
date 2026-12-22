import sys, json
sys.path.insert(0, f'/tmp/finsure/snap/{sys.argv[1]}'); sys.path.insert(0, '/tmp/finsure')
from collections import defaultdict
from src.engine import finance_core as C
from src.cards.finance import floor as F
from gen import fz
w = defaultdict(int); n = 0; dec = defaultdict(list); trn = defaultdict(list); R = [json.loads(l) for fn in sys.argv[2:] for l in open(fn)]
deck = defaultdict(lambda: [0, 0])
for r in R:
    n += 1; w[(r['A'], r['B'])[r['w']]] += 1 if r['w'] is not None else 0
    if r['A'] != r['B']:
        i = 0 if 'sure=0' not in r['A'] else 1; d = r['da'] if i == 0 else r['db']; deck[d][0] += r['w'] == i; deck[d][1] += 1
    f = C.new_floor(r['seed'], (F.deck(r['da']), F.deck(r['db']))); acc = defaultdict(float)
    for m, ms in zip(r['moves'], r['times']):
        i = C.to_move(f); who = (r['A'], r['B'])[i]
        if f.phase != 'deal':
            if ms > 0.5: dec[who].append(ms)
            acc[who, f.turn, f.active == i] += ms
        C.apply(f, fz(m))
    for (who, t, own), x in acc.items():
        if own: trn[who].append(x)
def q(a, p): a = sorted(a); return round(a[min(len(a) - 1, int(len(a) * p))])
for s in w:
    print(s, 'won', w[s], 'of', n, f"{w[s]/n:.3f} +-{1.96*(w[s]/n*(1-w[s]/n)/n)**.5:.3f}", '| decision ms: middle', q(dec[s], .5), '99th', q(dec[s], .99), 'most', q(dec[s], 1), '| turn ms: mean', round(sum(trn[s]) / len(trn[s])), 'middle', q(trn[s], .5), '99th', q(trn[s], .99), 'most', q(trn[s], 1), 'turns', len(trn[s]))
print({k: f'{a}/{b}' for k, (a, b) in deck.items()})
