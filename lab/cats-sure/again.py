"""again.py MATCHES COUNTED OUT PART OF LOOKS TRIES FROM_ROUND   Hard asked again, TRIES times, wherever a sure win (or the way out of a sure loss) can be thrown away."""
import sys, json, random, time
sys.path.insert(0, '~/wt/cats'); sys.path.insert(0, '~/lab/cats-sure')
from src.ai.cats import registry as R
from src.engine import cat_house as E
import old_bot
src, counted, out, part, of, looks, tries, first = sys.argv[1], sys.argv[2], sys.argv[3], *map(int, sys.argv[4:9])
ms = [json.loads(l) for l in open(src)]
f = open(out, 'w'); T = {}; took = []
for i, l in enumerate(open(counted)):
    r = json.loads(l)
    if i % of != part or r['round'] < first: continue
    s = r['sure'] and len(r['sure']) < len(r['legal']); d = r['alive'] and len(r['alive']) < len(r['legal'])
    if not (s or d): continue
    m = ms[r['match']]; h = R.build_match(m['seed'], m['a'], m['b'], lambda s: None, lambda s: None).game
    for mv in m['moves'][:r['ply']]: E.play(h, mv)
    legal = E.legal(h)
    for k in range(tries):
        t = time.perf_counter(); found = old_bot.search(h, r['me'], looks, random.Random(f"{i} {k}")); took.append(time.perf_counter() - t)
        mv = max(legal, key=lambda q: found[q][0] if q in found else -1)
        for kind, on, good in (('sure', s, r['sure']), ('dead', d, r['alive'])):
            if on:
                c = T.setdefault(f"{kind} {r['round']}", [0, 0]); c[0] += 1; c[1] += mv in good
                if mv not in good: f.write(json.dumps({'match': r['match'], 'ply': r['ply'], 'kind': kind, 'move': mv, 'round': r['round']}) + '\n')
took.sort(); print(json.dumps({'looks': looks, 'T': T, 'median': took[len(took) // 2], 'longest': took[-1]}))
