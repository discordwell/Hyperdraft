"""what Hard throws away to Graceful Charity: for each card, how often it was there and how often it went (positions from quick matches)"""
import sys, os, random, collections; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from src.ai.yugioh import sense as S, bot as B, judge as Q
D = [k for k in DECKS if 'Graceful Charity' in DECKS[k].main]
def one(seed):
    r = random.Random(seed); a = r.choice(D); b = r.choice([k for k in DECKS if k != a])
    d = Y.new_duel(((DECKS[a].main, DECKS[a].extra), (DECKS[b].main, DECKS[b].extra)), seed); d.silent = frozenset((0, 1)); out = []
    while d.over is None and d.turn < 40:
        s = d.ask.seat
        if s == 0 and d.ask.kind not in ('main', 'respond') and d.ask.about and any(getattr(x, '__str__', None) and 'charity' in str(x).lower() for x in ([d.ask.about, d.ask.kind] + [d.name.get(z, '') for z in d.ask.about if isinstance(z, str)])):
            ms = Y.moves(d); m = B.think(d, 0, random.Random(seed), B.HARD); out.append((a, d.turn, tuple(d.name[c] for c in d.hand[0]), d.name.get(m[2][0] if m[2] else m[1], str(m)))); Y.take(d, m); continue
        Y.take(d, S.quick(d, r))
    return out
if __name__ == '__main__':
    with Pool(6) as p: rows = [x for l in p.imap_unordered(one, range(1, 1200)) for x in l]
    print(len(rows), rows[:2]); C = collections.defaultdict(lambda: [0, 0])
    for a, t, h, g in rows:
        for n in set(h): C[a, n][0] += 1
        C[a, g][1] += 1
    for a in D: print(a, ' | '.join('%s %d%% of %d' % (n, 100 * v[1] / max(1, v[0]), v[0]) for (k, n), v in sorted(C.items(), key=lambda e: -e[1][1] / max(1, e[1][0])) if k == a and v[0] > 7))
