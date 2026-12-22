import sys, json, random
sys.path.insert(0, '~/wt/cats'); sys.path.insert(0, '~/lab/cats-sure')
from src.ai.cats import registry as R
from src.engine import cat_house as E
import old_bot, exact
src, mi, ply, tries = sys.argv[1], *map(int, sys.argv[2:5])
m = json.loads(open(src).readlines()[mi]); h = R.build_match(m['seed'], m['a'], m['b'], lambda s: None, lambda s: None).game
for mv in m['moves'][:ply]: E.play(h, mv)
me = E.to_move(h); s = exact.Sure(me).moves(h)
for k in range(tries):
    f = old_bot.search(h, me, 10000, random.Random(k))
    print([(h.cats[q >> 2].name + '>' + str(q & 3), f[q][0], round(f[q][1] / f[q][0], 3), round(f[q][4] / f[q][0], 3), 'SURE' if q in s else '') for q in E.legal(h)])
