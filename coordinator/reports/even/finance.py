"""Finance for cloud.py and fit.py. SNAP names the frozen, compiled copy of the game it plays with (/tmp/fineven/snap.sh makes one)."""
import os, random, sys, time
sys.path.insert(0, '/tmp/fineven/snap/' + os.environ.get('SNAP', 'e0'))
from dataclasses import replace
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import mind as M

DECKS = {d: dict(x) for d, x in F.DECKS.items()}
OUT = {
    "Old Money": {"Elephant": 1, "Fat Cat": 1, "Hawk": 2, "Golden Goose": 1, "Hot Tip": 2, "Piggy Bank": 1},
    "Bull Run": {"Too Big to Fail": 2, "Day Trader": 1, "Groundhog": 1, "Merger": 1, "Unicorn": 1, "Bull Calf": 1},
    "Bear Raid": {"Rate Hike": 2, "Downgrade": 2, "Black Swan": 1, "Bear Market": 1, "Hedgehog": 1},
    "Vulture Fund": {"Crash": 1, "Phoenix": 1, "Hyena": 1, "Night Owl": 1, "Lemmings": 1, "Zombie Company": 1},
    "Quick Money": {"Lone Wolf": 1, "Cheetah": 1, "After Hours": 1, "Pump and Dump": 1, "Fox": 1, "Umbrella": 1, "Stock Split": 1},
    "The Deep End": {"Dark Pool": 1, "Short Sale": 1, "Foreclose": 1, "Poison Pill": 1, "Piranhas": 1},
}
IN = {
    "Old Money": {"Monopoly": 1, "Hedgehog": 1, "Night Owl": 1, "Day Trader": 1},
    "Bull Run": {"Golden Parachute": 1, "Umbrella": 1, "Night Owl": 1, "Hedgehog": 1, "Short Sale": 1},
    "Bear Raid": {"Night Owl": 1, "Compound Interest": 1, "Audit": 1, "Crash": 1},
    "Vulture Fund": {"Hedgehog": 1, "Day Trader": 1, "Audit": 1, "Groundhog": 1},
    "Quick Money": {"Day Trader": 1, "Night Owl": 1, "Groundhog": 1, "Forced Sale": 1},
    "The Deep End": {"Audit": 1, "Forced Sale": 1, "Night Owl": 1, "Hedgehog": 1},
}
NUMBERS = {
    "Monopoly's rent": ("Monopoly", 1, 2), "Golden Goose's cost": ("Golden Goose", 3, 2), "Squirrel's Health": ("Squirrel", 2, 3),
    "Hyena's Health": ("Hyena", 3, 2), "Hyena's bite": ("Hyena", 2, 1), "Phoenix's cost": ("Phoenix", 5, 6),
    "Black Swan's cost": ("Black Swan", 5, 6), "Grizzly's bite": ("Grizzly", 3, 4),
    "Lone Wolf's bonus": ("Lone Wolf", 3, 2), "Cheetah's cost": ("Cheetah", 4, 5), "Golden Parachute's cost": ("Golden Parachute", 2, 1),
}


def _rent(n):
    def f(f, me, attacker):
        if attacker.seat != me.seat: f.lose(attacker.seat, n, me.card.name, me.id); f.gain(me.seat, n, me.id)
    return f


def _bite(n): return lambda f, me, dead, debt: f.lose(dead.seat, n, me.card.name, me.id) if dead.seat != me.seat else None
def _hyena(n): return lambda f, me, dead, debt: f.lose(1 - me.seat, n, me.card.name, me.id) if dead.seat == me.seat else None
def _wolf(n): return lambda f, me: f.for_now(me, n) if len(f.sent) == 1 else None


FIELD = {"Monopoly's rent": ("any_attacks", _rent), "Grizzly's bite": ("any_dies", _bite), "Hyena's bite": ("any_dies", _hyena), "Lone Wolf's bonus": ("attacks", _wolf)}
AS_SERVED = {k: getattr(C.CARDS[c], FIELD[k][0] if k in FIELD else k.split()[-1].lower()) for k, (c, *_) in NUMBERS.items()}


def mind(level, seat, seed):
    """"hard:tries=16,nodes=160", or "@hard": at the table's clock (counted in the process's own time)."""
    name, _, rest = level.lstrip('@').partition(':'); lv = M.LEVELS[name]
    for x in filter(None, rest.split(',')):
        k, v = x.split('='); lv = replace(lv, **{k: type(getattr(lv, k))(float(v))})
    late = None
    if level[0] == '@':
        from src.table import patience; from src.ai.finance import bot as B
        patience.time = type('T', (), {'monotonic': staticmethod(time.process_time)}); late = (patience.Patience(name), B.CEILING_S[name])
    return M.Mind(seat, lv, random.Random(seed)), late


def play(seed, lists, numbers, first, level):
    for k, (card, served, *_) in NUMBERS.items():
        name, make = FIELD.get(k, (k.split()[-1].lower(), lambda n: n))
        setattr(C.CARDS[card], name, make(numbers[k]) if k in numbers else AS_SERVED[k])
    f = C.new_floor(seed, tuple([C.CARDS[c] for c, n in x.items() for _ in range(n)] for _, x in lists), first)
    ms = [mind(level or 'hard', i, seed * 2 + 1 + i) for i in (0, 1)]; last = None; k = 0; t = time.process_time()
    while f.winner is None and f.turn < 120 and k < 3000:
        i = C.to_move(f); k += 1; m, cl = ms[i]; late = None
        if cl:
            if i != last: cl[0].begin()
            until = cl[0]() + cl[1]; late = lambda: cl[0]() > until
        last = i; mv = m.move(f, late); why = C.apply(f, mv); assert why is None, (mv, why); f.log = []
    return dict(w=f.winner, turn=f.turn, t=round(time.process_time() - t, 2))
