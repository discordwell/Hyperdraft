"""watch.py deckA deckB seed [tries per move=150] [show=3]: a match move by move with what the bot thought of each choice (run in a compiled copy)"""
import sys, os, random; sys.path.insert(0, os.getcwd())
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from src.ai.yugioh import sense as S, bot as B, judge as Q
from src.ai.yugioh.port import _Words
a, b, seed = sys.argv[1], sys.argv[2], int(sys.argv[3]); tries = int(sys.argv[4]) if len(sys.argv) > 4 else 150; show_n = int(sys.argv[5]) if len(sys.argv) > 5 else 3
d = Y.new_duel(((DECKS[a].main, DECKS[a].extra), (DECKS[b].main, DECKS[b].extra)), seed); d.silent = frozenset((0, 1)); rng = random.Random(seed); last = None
def st(m): return f"{m.card.name}{'' if m.pos == 'atk' else '/' + m.pos} {Y.attack_of(d, m) if m.pos == 'atk' else Y.defence_of(d, m)}"
def show():
    for s in (0, 1): print(f"   {(a, b)[s]}{s} {d.lp[s]} hand[{', '.join(d.name[c] for c in d.hand[s])}] field[{'; '.join(st(m) for m in d.mons(s))}] back[{'; '.join(x.card.name + ('' if x.up else ' (down)') for x in d.backs(s))}] deck {len(d.deck[s])}")
while d.over is None and d.turn < 80:
    if d.turn != last: last = d.turn; print(f"\n== turn {d.turn} ({(a, b)[d.active]}{d.active})  judge says {Q.chance(d, d.active):.2f}"); show()
    s = d.ask.seat; listed = B.worth_trying(d, s, Y.moves(d))
    if len(listed) == 1: Y.take(d, listed[0]); continue
    best = B.think(d, s, rng, B.HARD)
    tot = [0.0] * len(listed)
    for _ in range(tries):
        w = d.copy(); w.plain = True; Y.redeal(w, s, random.Random(rng.getrandbits(60)), S.guess); luck = rng.getrandbits(60)
        for i, m in enumerate(listed): tot[i] += B.play_on(w, s, m, luck, 3)
    lean = [B.HARD.habit * min(max(S.lean(d, s, m, v), -6.0), 6.0) for m, v in zip(listed, S.look(d, listed))]
    order = sorted(range(len(listed)), key=lambda i: (listed[i] != best, -(tot[i] / tries + lean[i]))); W = _Words(d, s)
    def words(m):
        try: return W.of(m)
        except Exception: return str(m)
    print(('        ' if s != d.active else '  ') + f"{s}: {words(listed[order[0]])}   " + ' | '.join(f"{words(listed[i])} {tot[i] / tries:.2f}" for i in order[:show_n]) + (f" ({len(listed)})" if len(listed) > show_n else ''))
    m = listed[order[0]]
    if m[0] == 'guess': print('       GUESS', m[2][0], 'at', d.name[m[1]], 'odds', {k: round(v, 2) for k, v in S.odds(d, s, d.spell(m[1])).items()})
    Y.take(d, m)
show(); print('OVER', d.over, d.turn)
