"""div.py SECS PROCS MATCHES: among the eight lines tried out, at most S that play the same cards: what the one chosen is worth, against the choice among today's eight (same deals)"""
import sys, os, json, time, random; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.cards.hearth import decks
from src.engine import hearthstone_core as C
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.judge import judge, GUIDE
from src.ai.hearthstone.port import redeal
from src.table.games.hearthstone import _threat
Move = C.Move; S = (1, 2, 3, 4); N = 8
def apart(found, most, same):
    met, plays, out, late = {}, {}, [], []
    for line in found:
        used = frozenset((m.kind, m.src) for m in line.moves if m.kind != 'attack'); met[used] = met.get(used, 0) + 1
        if met[used] > B.ALIKE: continue
        p = frozenset(m.src for m in line.moves if m.kind in ('play', 'power')); plays[p] = plays.get(p, 0) + 1
        (out if plays[p] <= same else late).append(line)
        if len(out) == most: break
    return (out + late)[:most]
def part(a):
    n, secs, files = a; J = judge(GUIDE); rng = random.Random(n); end = time.time() + secs; R = []
    ms = [json.loads(l) for f in files for l in open(f)]; rng.shuffle(ms)
    for m in ms:
        g = C.new_game((decks.deck(m['da']), decks.deck(m['db'])), m['seed']); last = None; pick = set(rng.sample(range(3, max(8, m['turn'] + 1)), min(4, m['turn'])))
        for mv in m['moves']:
            if time.time() > end: return R
            if g.phase == 'main' and g.turn != last:
                last = g.turn
                if g.turn in pick:
                    me = g.active; w = g.clone(); redeal(w, me, rng); s = w.sides[me]; known = frozenset(c.id for c in s.hand) | frozenset(x.card.id for x in s.hearth)
                    L = B.plans(w, me, J, 14, 1600, known)
                    if len(L) > N and not L[0].game.over:
                        T = {}
                        def val(l, a, b):
                            k = l.moves; t = T.setdefault(k, {})
                            for d in range(a, b):
                                if d not in t: t[d] = B.tried(g, me, k if l.game.blind else k + (B.END,), J, 4, d)
                            return sum(t[d] for d in range(a, b)) / (b - a)
                        got = {'risk': g.sides[me].life + g.sides[me].armor <= _threat(g, me) + 4}
                        for name, ls in [(0, B._apart(L, N))] + [(x, apart(L, N, x)) for x in S]:
                            best = max(ls, key=lambda l: val(l, 0, 40)); got[name] = val(best, 1000, 1080)
                        R.append(got)
            g.blind = False; g.do(Move(*mv))
    return R
if __name__ == '__main__':
    secs, procs, *files = sys.argv[1:]
    with Pool(int(procs)) as p: R = [r for x in p.map(part, [(i, float(secs), files) for i in range(int(procs))]) for r in x]
    for what, Q in (('all', R), ('in danger', [r for r in R if r['risk']])):
        n = len(Q); print(what, n, 'turns')
        for x in S if n else ():
            d = [100 * (r[x] - r[0]) for r in Q]; m = sum(d) / n; sd = (sum((y - m) ** 2 for y in d) / n) ** .5
            print(f'  at most {x} with the same plays: {m:+.2f} (+-{1.96 * sd / n ** .5:.2f}) points a turn; better by 5 and more {sum(y >= 5 for y in d)}, worse {sum(y <= -5 for y in d)}')
