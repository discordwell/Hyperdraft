"""Finance for cloud.py and fit.py. SNAP names the frozen, compiled copy of the game it plays with (/tmp/fineven/snap.sh makes one).
Snapshot e0 (the one all clouds of 2026-12-22 used) has the lists as they were served before; g2 has the pick in them, so its rows say no changes."""
import os, random, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import lab
from dataclasses import replace
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import mind as M

DECKS = {d: dict(x) for d, x in F.DECKS.items()}
# The first cloud (cm1) had more in it: Old Money Elephant, Fat Cat; Bull Run Merger, Bull Calf, Night Owl; Bear Raid Hedgehog, Margin Call,
# Crash; Vulture Fund Night Owl, Lemmings, Groundhog; Quick Money Umbrella, Groundhog, Forced Sale; The Deep End five out and four in.
OUT = {
    "Old Money": {"Hawk": 2, "Golden Goose": 2, "Cash Cow": 2, "Elephant": 2, "Dividend": 2},
    "Bull Run": {"Day Trader": 2, "Groundhog": 2, "Unicorn": 2, "Charging Bull": 2, "Merger": 2},
    "Bear Raid": {"Rate Hike": 2, "Black Swan": 2, "Bear Market": 2, "Margin Call": 2, "Bear Cub": 2},
    "Vulture Fund": {"Crash": 2, "Hyena": 2, "Zombie Company": 2, "Chapter Eleven": 2, "Night Owl": 2},
    "Quick Money": {"Umbrella": 2, "Bluff": 2, "Ticker": 2, "Grasshopper": 2, "Hot Tip": 2},
    "The Deep End": {"Pilot Fish": 2, "Crocodile": 2, "Whale": 2, "Undertow": 2, "Anglerfish": 2},
}
IN = {
    "Old Money": {"Monopoly": 1, "Hedgehog": 1, "Night Owl": 1, "Day Trader": 2, "Piggy Bank": 1},
    "Bull Run": {"Hedgehog": 2, "Short Sale": 2, "Night Owl": 2, "Umbrella": 1},
    "Bear Raid": {"Compound Interest": 1, "Audit": 2, "Day Trader": 2, "Crash": 2},
    "Vulture Fund": {"Hedgehog": 1, "Phoenix": 1, "Day Trader": 2, "Groundhog": 2},
    "Quick Money": {"Cheetah": 1, "Hedgehog": 2, "Night Owl": 2, "Forced Sale": 2, "Day Trader": 1},
    "The Deep End": {"Hedgehog": 2, "Night Owl": 2, "Day Trader": 2, "Forced Sale": 1},
}
NUMBERS = {
    "Monopoly's rent": ("Monopoly", 1, 2), "Squirrel's Health": ("Squirrel", 2, 3), "Hyena's bite": ("Hyena", 2, 1), "Grizzly's bite": ("Grizzly", 3, 2),
    "Black Swan's cost": ("Black Swan", 5, 6), "Golden Parachute's cost": ("Golden Parachute", 2, 1),
    "Lone Wolf's bonus": ("Lone Wolf", 3, 4), "Cheetah's cost": ("Cheetah", 4, 3), "Hare's Health": ("Hare", 2, 3), "Hummingbird's Health": ("Hummingbird", 1, 2),
    "Fox's Health": ("Fox", 3, 4), "Grasshopper's Attack": ("Grasshopper", 2, 3), "Pump and Dump's cost": ("Pump and Dump", 2, 1),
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
    f = lab.new_floor(seed, tuple([C.CARDS[c] for c, n in x.items() for _ in range(n)] for _, x in lists), first)
    ms = [mind(level or 'hard', i, seed * 2 + 1 + i) for i in (0, 1)]; last = None; k = 0; t = time.process_time(); played = [set(), set()]; seen = [set(), set()]; kept = None; early = [[], []]; lead = []
    while f.winner is None and f.turn < 120 and k < 3000:
        i = C.to_move(f); k += 1; m, cl = ms[i]; late = None
        if kept is None and f.phase != 'deal': kept = [sorted(c.name for _, c in s.hand) for s in f.seats]      # with the first card who begins has drawn
        if cl:
            if i != last: cl[0].begin()
            until = cl[0]() + cl[1]; late = lambda: cl[0]() > until
        if f.phase == 'main' and f.day == len(lead): lead.append([f.seats[0].capital - f.seats[1].capital, sum(map(f.attack, f.seats[0].floor)) - sum(map(f.attack, f.seats[1].floor))])   # as each day begins
        last = i; mv = m.move(f, late)
        for j in (0, 1): seen[j].update(c.name for _, c in f.seats[j].hand)
        if mv[0] == 'play':
            name = next(c for x, c in f.seats[i].hand if x == mv[1]).name; played[i].add(name)
            if f.day < 3: early[i].append([f.day + 1, name])
        why = C.apply(f, mv); assert why is None, (mv, why); f.log = []
    return dict(w=f.winner, turn=f.turn, t=round(time.process_time() - t, 2), played=[sorted(x) for x in played], seen=[sorted(x) for x in seen], kept=kept, early=early, lead=lead, capital=[s.capital for s in f.seats], paid=[s.paid for s in f.seats])
