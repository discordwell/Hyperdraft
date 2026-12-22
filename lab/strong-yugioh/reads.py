"""Is a guess as sure as it says?  reads.py SECONDS PROCS : at each turn's start, every card that may be guessed at, the best guess, its odds, and whether it is right."""
import sys, os, random, time, collections; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.ai.yugioh import bot as B, sense
from src.ai.yugioh.port import new_game
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
NAMES = sorted(DECKS); M = B.Mind(tries=60)
def match(seed):
    rng = random.Random(seed); a, b = rng.choice(NAMES), rng.choice(NAMES); d = new_game(DECKS[a], DECKS[b], seed).duel; d.log = None; out = []; last = 0
    d.silent = frozenset((0, 1))
    while d.over is None and d.turn < 100:
        mv = Y.moves(d); m = mv[0] if len(mv) == 1 else B.think(d, d.ask.seat, rng, M)
        if d.ask.kind == 'main':
            me = d.ask.seat
            if m[0] == 'guess' or last != d.turn:
                for cid in Y.guessable(d, 1 - me):
                    if m[0] == 'guess' and cid != m[1]: continue
                    o = sense.odds(d, me, d.spell(cid)); w = max(o, key=o.get) if m[0] != 'guess' else m[2][0]
                    out.append(('made' if m[0] == 'guess' else 'seen', (a, b)[1 - me], w, o[w], Y.guessed_right(Y.CARDS[d.name[cid]], w), d.name[cid]))
            last = d.turn
        Y.take(d, m)
    return out
if __name__ == '__main__':
    lim = float(sys.argv[1]); t0 = time.time(); rows = []
    with Pool(int(sys.argv[2])) as pool:
        for r in pool.imap_unordered(match, range(80000, 90000)):
            rows += r
            if time.time() - t0 > lim: pool.terminate(); break
    for kind in ('seen', 'made'):
        for deck in NAMES + ['']:
            x = [r for r in rows if r[0] == kind and deck in ('', r[1])]
            if x: print(kind, deck or 'all', len(x), f'said {sum(r[3] for r in x)/len(x):.2f} right {sum(r[4] for r in x)/len(x):.2f}', '|', '; '.join(f'{lo:.1f}+: {sum(r[3] for r in y)/len(y):.2f}/{sum(r[4] for r in y)/len(y):.2f} of {len(y)}' for lo in (.3, .4, .5, .6, .7, .8, .9) for y in [[r for r in x if lo <= r[3] < lo + .1]] if y))
        c = collections.Counter((r[1], r[2], r[5]) for r in rows if r[0] == kind and not r[4]); print('  wrong most:', c.most_common(14))
