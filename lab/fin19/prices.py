"""Every number of the board that says what the Rate will take, over matches played, against what then is taken when both only end their turns."""
import sys, random, time
from collections import Counter
sys.path.insert(0, '.')
from src.ai.finance import registry
from src.ai.finance.port import PORT, SEATS
from src.engine import finance_core as C
from src.table.games.finance import GAME
from src.cards.finance.floor import DECKS

bad, n = Counter(), Counter(); shown = {}
def played(f, me):
    """seat -> day -> (rate, bill, out by then), playing both turns out."""
    g = C._left_alone(f); out = {0: {}, 1: {}}
    while g.winner is None and g.day < f.day + C.TAPE_SHOWN:
        s, day, before = g.active, g.day, g.seats[g.active].paid
        r = None
        g.log = []
        C._finish(g)
        bills = [e for e in g.log if e['what'] == 'bill']
        out[s][day] = (bills[0]['rate'] if bills else None, g.seats[s].paid - before, g.seats[s].capital <= 0)
    return out, g
names = list(DECKS)
t0 = time.time(); k = int(sys.argv[1]) if len(sys.argv) > 1 else 40
for seed in range(k):
    rng = random.Random(seed); a, b = rng.choice(names), rng.choice(names)
    m = registry.build_match(seed, a, b, registry.BOTS['regular'](seed, a), registry.BOTS['regular'](seed+1, b))
    f = m.game; steps = 0
    while f.winner is None and steps < 600:
        steps += 1
        d = PORT.decision(f)
        if f.phase == 'main' and f.ask is None:
            for me in (0, 1):
                b_ = GAME.board(f, SEATS[me]); truth, g = played(f, me)
                for i, day in enumerate(b_['tape']):
                    for who, seat in (('your', me), ('their', 1 - me)):
                        rate, bill = day[f'{who}_rate'], day[f'{who}_bill']
                        if rate is None: continue
                        key = f'{who} bill day+{min(i,9)}'
                        t = truth[seat].get(f.day + i)
                        if t is None: continue
                        n[key] += 1
                        if t[1] != bill:
                            bad[key] += 1; shown.setdefault(key, []).append((seed, steps, bill, t, rate, [(p.card.name, p.debt) for p in f.seats[seat].floor], [p.card.name for s in f.seats for p in s.fixtures], f.active == seat))
                        if t[0] is not None:
                            n['rate ' + key] += 1
                            if t[0] != rate: bad['rate ' + key] += 1; shown.setdefault('rate '+key, []).append((seed, steps, rate, t, [p.card.name for s in f.seats for p in s.fixtures + s.floor]))
        act = m.bots[d.seat if hasattr(d,'seat') else SEATS[C.to_move(f)]].decide(f, d, PORT)
        PORT.apply(f, act)
print(round(time.time() - t0, 1), 's')
for key in sorted(n): print(key, bad[key], 'of', n[key])
for key, v in shown.items(): print(key, *v[:3], sep='\n   ')
