"""Finance for cloud.py and fit.py, on the rules in the folder CORE (a copy of src with the compiled cores laid in; run.sh makes it)."""
import os, random, sys, time
sys.path.insert(0, os.environ.get('CORE') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')))
from dataclasses import replace
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import mind as M

DECKS = {d: dict(x) for d, x in F.DECKS.items()}
OUT, IN, NUMBERS = {}, {}, {}
if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'moves.py')):
    from moves import OUT, IN, NUMBERS, FIELD
else:
    FIELD = {}
AS_SERVED = {k: getattr(C.CARDS[c], FIELD[k][0] if k in FIELD else k.split()[-1].lower()) for k, (c, *_) in NUMBERS.items()}


def mind(level, seat, seed):
    name, _, rest = level.partition(':'); lv = M.LEVELS[name]
    for x in filter(None, rest.split(',')):
        k, v = x.split('='); lv = replace(lv, **{k: type(getattr(lv, k))(float(v))})
    return M.Mind(seat, lv, random.Random(seed))


def stands(f, i):
    s = f.seats[i]
    return dict(floor=[(p.card.name, f.attack(p), f.health(p), p.debt, int(p.spent), int(p.new), [g[1].name for g in p.gear]) for p in s.floor], fix=[p.card.name for p in s.fixtures],
                hid=[p.card.name for p in s.hidden], hand=[c.name for _, c in s.hand], cash=s.cash, lib=len(s.library))


def play(seed, lists, numbers, first, level):
    for k, (card, served, *_) in NUMBERS.items():
        name, make = FIELD.get(k, (k.split()[-1].lower(), lambda n: n))
        setattr(C.CARDS[card], name, make(numbers[k]) if k in numbers else AS_SERVED[k])
    f = C.new_floor(seed, tuple([C.CARDS[c] for c, n in x.items() for _ in range(n)] for _, x in lists), first)
    kinds = (level or 'hard').split('/'); ms = [mind(kinds[i % len(kinds)], i, seed * 2 + 1 + i) for i in (0, 1)]
    k = 0; t = time.process_time(); T = []; now = 0; row = None; held = [{}, {}]; went = [[], []]
    def cap(i): return f.seats[i].capital
    while f.winner is None and f.turn < 120 and k < 3000:
        i = C.to_move(f); k += 1
        if f.turn != now:
            if row: row['c'] += [cap(0), cap(1)]
            now = f.turn; row = dict(t=now, s=f.active, r=f.rate(f.active), c=[cap(0), cap(1)], m=[], was=[stands(f, 0), stands(f, 1)]); T.append(row)
        for j in (0, 1):
            here = {x for x, _ in f.seats[j].hand}
            for x, c in f.seats[j].hand:
                if x not in held[j]: held[j][x] = [c.name, f.turn, None]
        mv = ms[i].move(f)
        if mv[0] == 'play':
            card = next(c for x, c in f.seats[i].hand if x == mv[1]); held[i][mv[1]][2] = f.turn
        if row and mv[0] not in ('done', 'end'):
            at = lambda x: next((p.card.name for s in f.seats for p in s.floor + s.fixtures if p.id == x), x)
            row['m'].append([i, mv[0], card.name if mv[0] == 'play' else at(mv[1]) if len(mv) > 1 else '', *([at(x) for x in mv[2]] if mv[0] == 'play' else mv[2:3] if mv[0] in ('borrow', 'repay') else [])])
        why = C.apply(f, mv); assert why is None, (mv, why); f.log = []
    if row: row['c'] += [cap(0), cap(1)]
    # only what is asked about is kept whole: the turn that ends it, and those that take 20 or more
    for r in T:
        a, b, c, d = r['c']; foe = 1 - r['s']; fell = r['c'][foe] - r['c'][2 + foe]
        if not (r is T[-1] or fell >= 20): r.pop('was'); r['m'] = [x[2] for x in r['m'] if x[1] == 'play' and x[0] == r['s']]
    return dict(w=f.winner, turn=f.turn, why=f.cause, t=round(time.process_time() - t, 2), T=T, held=[[v for v in held[i].values()] for i in (0, 1)])
