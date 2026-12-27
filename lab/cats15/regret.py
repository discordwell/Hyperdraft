"""regret.py <part>/<parts> <seconds>: how much worth Hard's choice at 10,000 looks gives away against what 150,000 looks say, by the rule that picks from what it found. Positions out of matches of the search against itself."""
import json, random, sys, time
sys.path.insert(0, '~/wt/cats')
from src.ai.cat_house import bot as B
from src.engine import cat_house as E
from src.cards.cats.house import DECKS
i, n = map(int, sys.argv[1].split('/')); until = time.time() + float(sys.argv[2]); names = sorted(DECKS); g = i
while time.time() < until:
    rng = random.Random(900 + g); a, b = DECKS[names[g % 6]], DECKS[names[g // 6 % 6]]; g += n
    h = E.deal(((a.head, a.cats), (b.head, b.cats)), g); stop = rng.randrange(2, 17)
    k = 0
    while h.phase != E.OVER and k < stop:
        l = E.legal(h); f = B.search(h.copy(), E.to_move(h), 400, rng) if len(l) > 1 else {l[0]: [1]}; E.play(h, max(f, key=lambda m: f[m][0])); k += 1
    if h.phase == E.OVER or len(E.legal(h)) < 3: continue
    me = E.to_move(h); true = {m: v[1] / v[0] for m, v in B.search(h.copy(), me, 150000, rng).items() if v[0] > 300}
    top = max(true.values()); row = {'g': g, 'round': h.round, 'phase': h.phase, 'moves': len(E.legal(h))}
    for seed in range(4):
        f = B.search(h.copy(), me, 10000, random.Random(seed)); mean = {m: v[1] / max(1, v[0]) for m, v in f.items()}; many = max(v[0] for v in f.values())
        two = [B.search(h.copy(), me, 5000, random.Random(50 + 2 * seed + j)) for j in (0, 1)]
        rules = {'most': max(f, key=lambda m: f[m][0]), **{f'worth{int(100 * q)}': max((m for m in f if f[m][0] >= q * many), key=mean.get) for q in (.1, .25, .5)},
                 'two': max(f, key=lambda m: sum(t[m][0] for t in two if m in t)), 'twoworth': max(f, key=lambda m: sum(t[m][1] for t in two if m in t) / max(1, sum(t[m][0] for t in two if m in t)) - (sum(t[m][0] for t in two if m in t) < 500))}
        for r, m in rules.items(): row[r] = row.get(r, 0) + (top - true.get(m, min(true.values()))) / 4
    print(json.dumps(row), flush=True)
