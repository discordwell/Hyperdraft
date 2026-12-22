import sys, json
sys.path.insert(0, '~/wt/cats'); sys.path.insert(0, '~/lab/cats-sure')
from src.ai.cats import registry as R
from src.engine import cat_house as E
import exact
ms = [json.loads(l) for l in open('all.jsonl')]
for mi, ply in ((188, 17), (226, 17), (207, 18)):
    m = ms[mi]; h = R.build_match(m['seed'], m['a'], m['b'], lambda s: None, lambda s: None).game
    for mv in m['moves'][:ply]: E.play(h, mv)
    me = E.to_move(h); ds = list(exact.deals(h, me))
    print(mi, len(ds), 'deals; comes out without losing, all open:')
    for q in E.legal(h):
        n = 0
        for d in ds:
            w = d.copy(); E.play(w, q); n += exact._saves(w, me)
        print('  ', h.cats[q >> 2].name, q & 3, n, '<- played' if q == m['moves'][ply] else '')
    for mv in m['moves'][ply:]:
        s = E.to_move(h); print('     ', 'me  ' if s == me else 'they', h.phase, mv if mv < 4 else (h.cats[mv >> 2].name, E.PLACES[mv & 3] if h.phase == E.LEAD else ''), end=' '); E.play(h, mv); print(E.score(h, me), E.score(h, 1 - me))
