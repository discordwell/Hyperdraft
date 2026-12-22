"""is it right to end the turn with a Stealth Bird that could be flipped? positions from quick matches of Burn; each line judged three turns on, and played to the end"""
import sys, os, random, collections; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from src.ai.yugioh import sense as S, bot as B, judge as Q
D = list(DECKS)
def one(seed):
    r = random.Random(seed); foe = r.choice([k for k in D if k != 'burn'])
    d = Y.new_duel(((DECKS['burn'].main, DECKS['burn'].extra), (DECKS[foe].main, DECKS[foe].extra)), seed); d.silent = frozenset((0, 1)); last = 0
    while d.over is None and d.turn < 60:
        if d.ask.kind == 'main' and d.active == 0 and d.turn != last:
            last = d.turn; fl = [m for m in Y.moves(d) if m[0] == 'flip' and d.name.get(m[1]) == 'Stealth Bird' and d.mon(m[1]).pos == Y.SET]
            if fl and d.turn >= 6 and r.random() < .3:
                out = []
                for line in (('end',), ('flip', 'use', 'end'), ('flip', 'on'), ('on',)):
                    j = w = 0.0; N = 80; q0 = random.Random(seed)
                    for _ in range(N):
                        x = d.copy(); x.plain = True; Y.redeal(x, 0, random.Random(q0.getrandbits(60)), S.guess); luck = q0.getrandbits(60); q = random.Random(luck); x.seed ^= luck
                        for v in line:
                            while x.over is None and x.turn == d.turn and x.ask.kind != 'main': Y.take(x, S.quick(x, q))
                            if x.over is not None or x.turn != d.turn or v == 'on': break
                            ms = [m for m in Y.moves(x) if (m[0] == 'end' if v == 'end' else m[0] == v and x.name.get(m[1]) == 'Stealth Bird' and m[1] == fl[0][1])]
                            if ms: Y.take(x, ms[0])
                        S.play_out(x, q, d.turn + 3, True); j += Q.chance(x, 0); S.play_out(x, q, 200, True)
                        w += .5 if x.over is None or x.over[0] is None else x.over[0] == 0
                    out.append((j / N, w / N))
                hard = B.think(d, 0, random.Random(seed), B.HARD)
                return out, hard[0] if hard[0] != 'flip' else 'flip ' + d.name[hard[1]], hard[0] == 'end'
        Y.take(d, S.quick(d, r))
if __name__ == '__main__':
    with Pool(6) as p: rows = [x for x in p.imap_unordered(one, range(1, 900)) if x]
    n = len(rows); print(n, 'positions; judged / won by the end, for: end at once; flip, hide again, end; flip and play on; play on')
    print('  '.join('%.3f/%.3f' % (sum(r[0][i][0] for r in rows) / n, sum(r[0][i][1] for r in rows) / n) for i in range(4)))
    e = [r for r in rows if r[2]]; print('Hard ends the turn there in %d of %d; in those:' % (len(e), n), '  '.join('%.3f/%.3f' % (sum(r[0][i][0] for r in e) / max(1, len(e)), sum(r[0][i][1] for r in e) / max(1, len(e))) for i in range(4)))
    print(collections.Counter(r[1] for r in rows).most_common(12))
