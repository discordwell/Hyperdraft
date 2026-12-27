"""after.py <games per lead> <looks> <part of parts> [nodoctor|nolandlord]: the match from before step 7 on, played out by the search on both sides after each of the Twin's three leads.
Whoever draws what is dealt anew for each game, the same deals for each lead."""
import json, random, sys, time
sys.path.insert(0, '~/wt/cats')
from collections import defaultdict
from src.table import store
from src.table.match import Match
from src.ai.cat_house import bot as B
from src.engine import cat_house as E
games, looks, part = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]; i, n = map(int, part.split('/')); without = sys.argv[4] if len(sys.argv) > 4 else ''
d = json.load(open('~/lab/cats15/2fafdea2d6c94922.json'))
h0 = Match.replay('x' * 16, store._setup(d), d['log'][:6]).now.game; me = E.to_move(h0)
if without:
    key = {'nodoctor': 'doctor', 'nolandlord': 'landlord'}[without]; idle = next(c for c, cat in h0.cats.items() if cat.key == key); print('idle:', key, 'of', idle // E.SIDE, 'mover', me); h0 = E.powerless(h0, idle)
twin = next(c for c in h0.hand[me] if h0.cats[c].key == 'twin')
won, ahead = defaultdict(list), defaultdict(list)
for g in range(games):
    if g % n != i: continue
    deal = random.Random(g); libs = [list(x) for x in h0.library]
    for x in libs: deal.shuffle(x)
    for place in (0, 1, 2):
        h = h0.copy(); h.library = [list(x) for x in libs]; rng = random.Random(g); E.play(h, 4 * twin + place)
        while h.phase != E.OVER:
            legal = E.legal(h)
            if len(legal) == 1: E.play(h, legal[0]); continue
            f = B.search(h.copy(), E.to_move(h), looks, rng, None, None); E.play(h, max(f, key=lambda mv: f[mv][0]))
        a = E.score(h, me) - E.score(h, 1 - me); won[place].append((a > 0) + .5 * (a == 0)); ahead[place].append(a)
    print(json.dumps({'g': g, **{E.PLACES[p]: ahead[p][-1] for p in (0, 1, 2)}}), flush=True)
print({E.PLACES[p]: (len(won[p]), round(sum(won[p]) / len(won[p]), 3), round(sum(ahead[p]) / len(ahead[p]), 2)) for p in won})
