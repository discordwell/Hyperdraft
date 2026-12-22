import sys, os, random, time; sys.path.insert(0, os.getcwd())
from src.ai.yugioh import bot as B, guide as G, sense, win
from src.ai.yugioh.port import new_game
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
import statistics as st
N = sorted(DECKS); M = B.Mind(tries=60); T = {}
def t(name, f):
    a = time.process_time(); r = f(); T.setdefault(name, []).append(time.process_time() - a); return r
for seed in range(10):
    rng = random.Random(seed); d = new_game(DECKS[N[seed % 5]], DECKS[N[(seed + 2) % 5]], seed).duel; d.log = None; d.silent = frozenset((0, 1))
    k = 0
    while d.over is None and d.turn < 16:
        mv = Y.moves(d); k += 1
        if len(mv) > 1 and d.ask.kind == 'main' and k % 5 == 0:
            me = d.ask.seat; r = random.Random(seed * 100 + k)
            t('hard', lambda: B.think(d, me, r, B.HARD))
            for step in (150,):
                ls = t(f'own{step}', lambda: G.turns(d, me, r, 8, lambda: False, sampled=0, step=step))
            t('grown', lambda: G.grown(d, me, G.dealt(d, me, r), r, lambda: False, set()))
            t('all1.2', lambda: G.turns(d, me, r, 8, (lambda e: lambda: time.process_time() > e)(time.process_time() + 1.2)))
        Y.take(d, mv[0] if len(mv) == 1 else B.think(d, d.ask.seat, rng, M))
for k, v in T.items(): print(k, len(v), 'median %.3f mean %.3f p90 %.3f' % (st.median(v), st.mean(v), sorted(v)[int(.9 * len(v))]))
