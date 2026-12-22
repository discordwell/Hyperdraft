"""What the chance of a turn's end gets wrong, by what stands there: Hard (60) v Hard matches; at the end of each turn the ender's chance by 24 deals played 2 turns on (as a line that ends sees it), and who won.
resid.py SECONDS PROCS OUT"""
import sys, os, random, time, json; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.ai.yugioh import bot as B, guide as G, sense, judge
from src.ai.yugioh.port import new_game
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
NAMES = sorted(DECKS); M = B.Mind(tries=60)
def feats(d, s):
    f = {}
    for who, t in (('my', s), ('their', 1 - s)):
        backs = [b for b in d.back[t] if b is not None and not b.up]; mons = [m for m in d.field[t] if m is not None]
        f[who + ' hand'] = len(d.hand[t]); f[who + ' downs'] = len(backs); f[who + ' set mons'] = sum(m.pos == Y.SET for m in mons); f[who + ' up mons'] = sum(m.pos != Y.SET for m in mons)
        f[who + ' life'] = d.lp[t] / 1000
    f['my traps down'] = sum(1 for b in d.back[s] if b is not None and not b.up and b.card.answers & {'attack', 'summon'})
    f['my new traps'] = sum(1 for b in d.back[s] if b is not None and not b.up and b.born == d.turn - 1 and b.card.answers & {'attack', 'summon'})
    f['my duds down'] = sum(1 for b in d.back[s] if b is not None and not b.up and not b.card.answers & {'attack', 'summon'})
    f['my passed'] = sum(1 for b in d.back[s] if b is not None and not b.up and b.id not in d.known and any(k in Y.GUESSES for k, _ in b.seen))
    f['their passed'] = sum(1 for b in d.back[1 - s] if b is not None and not b.up and b.id not in d.known and any(k in Y.GUESSES for k, _ in b.seen))
    return f
def match(seed):
    rng = random.Random(seed); a, b = rng.choice(NAMES), rng.choice(NAMES); d = new_game(DECKS[a], DECKS[b], seed).duel; d.log = None; at = []; last = 0
    d.silent = frozenset((0, 1))
    while d.over is None and d.turn < 100:
        if d.turn != last and d.ask.kind == 'main':
            last = d.turn
            if d.turn > 1:
                s = 1 - d.active; v = 0
                for i in range(24):
                    r = random.Random(seed * 1000 + d.turn * 50 + i); n = G.dealt(d, s, r); sense.play_out(n, r, d.turn + 2); v += judge.chance(n, s)
                at.append([(a, b)[s], (a, b)[1 - s], d.turn, v / 24, feats(d, s), s])
        mv = Y.moves(d); Y.take(d, mv[0] if len(mv) == 1 else B.think(d, d.ask.seat, rng, M))
    w = None if d.over is None else d.over[0]
    return [x[:5] + [.5 if w is None else float(w == x[5]), seed] for x in at]
if __name__ == '__main__':
    t0 = time.time(); rows = []
    with Pool(int(sys.argv[2])) as pool:
        for r in pool.imap_unordered(match, range(200000, 260000), chunksize=2):
            rows += r
            if time.time() - t0 > float(sys.argv[1]): pool.terminate(); break
    json.dump(rows, open(sys.argv[3], 'w')); print(len(rows), 'turns')
