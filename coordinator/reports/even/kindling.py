"""Kindling for cloud.py and fit.py. SNAP names the frozen, compiled copy of the game it plays with (/tmp/kineven/snap.sh makes one)."""
import os, random, sys, time
from dataclasses import replace
sys.path.insert(0, '/tmp/kineven/snap/' + os.environ.get('SNAP', 'k0'))
from src.engine import kindling_core as C
from src.cards.kindling import BOOK, CARDS, HAUNTS, DECKS as SERVED
from src.ai.kindling import bot as B, quick as Q
from src.ai.kindling.port import SEATS
from src.table import patience

DECKS = {d: dict(x.counts) for d, x in SERVED.items()}
CRYSTAL = {"storm": "stormglass", "orchard": "blossomstone", "fen": "rotstone", "thieves": "nightstone", "tent": "showstone", "dawn": "dawnglass"}
# Two copies of a card move at a time, which tells four times as much as one. What may leave and come keeps each deck's lights and its large forms.
OUT = {
    "storm": {"indexowl": 2, "windup": 2, "sparkwright": 2, "firecracker": 2, "undertow": 2, "slipaway": 2, "prism": 2, "temper": 2, "pack": 2, "workshop": 2, "deepbreath": 2},
    "orchard": {"lamplighter": 2, "acornguard": 2, "secondhelping": 2, "harvest": 2, "mending": 2, "dew": 2, "relight": 2, "spring": 2, "reliefguard": 2},
    "fen": {"alleyreaper": 2, "greenwolf": 2, "callback": 2, "bargain": 2, "spring": 2, "secondhelping": 2, "harvest": 2, "lure": 2, "wake": 2, "tangle": 2},
    "thieves": {"snitch": 2, "candle_eater": 2, "undertow": 2, "lure": 2, "homesick": 2, "wake": 2, "callback": 2, "slipaway": 2, "fingers": 2, "prismweasel": 1},
    "tent": {"alleyreaper": 2, "firecracker": 2, "temper": 2, "pack": 2, "bargain": 2, "lure": 2, "wake": 2, "callback": 2, "sip": 2},
    "dawn": {"gryphon": 2, "musketeer": 2, "halberds": 2, "reliefguard": 2, "holdfast": 2, "mending": 2, "archive": 2, "relight": 2, "temper": 2, "firecracker": 2},
}
IN = {
    "storm": {"musketeer": 2, "prismweasel": 2, "capelet": 2, "bellows": 1, "bookdrop": 1},
    "orchard": {"greenwolf": 2, "halberds": 2, "doorstone": 2, "archive": 2, "holdfast": 2},
    "fen": {"candle_eater": 2, "lullaby": 2, "snuff": 2, "homesick": 2, "dew": 2},
    "thieves": {"capelet": 1, "eightlet": 2, "alleyreaper": 2, "lullaby": 2, "moonhouse": 2, "snuff": 2, "bargain": 2},
    "tent": {"redtent": 2, "musketeer": 2, "homesick": 2, "snuff": 2, "lullaby": 2},
    "dawn": {"sunfort": 2, "lamplighter": 2, "bellows": 2, "doorstone": 1},
}

if os.environ.get('SET') == '4':                   # wide: charms work in any deck whatever light they leave; three copies at a time
    OUT = {
        "storm": {"indexowl": 2, "windup": 3, "sparkwright": 2, "firecracker": 2, "undertow": 2, "slipaway": 2, "prism": 2, "temper": 2, "pack": 2, "workshop": 2, "deepbreath": 3},
        "orchard": {"lamplighter": 3, "acornguard": 3, "secondhelping": 3, "harvest": 2, "mending": 2, "dew": 2, "relight": 3, "spring": 3, "reliefguard": 2, "petal": 1},
        "fen": {"alleyreaper": 2, "greenwolf": 2, "callback": 2, "bargain": 2, "spring": 2, "secondhelping": 3, "harvest": 2, "lure": 2, "wake": 3, "tangle": 3, "munch": 3},
        "thieves": {"snitch": 3, "candle_eater": 2, "undertow": 2, "lure": 2, "homesick": 2, "wake": 2, "callback": 2, "slipaway": 2, "fingers": 3, "prismweasel": 1, "indexowl": 1, "capelet": 3, "moonhouse": 2, "lullaby": 2},
        "tent": {"alleyreaper": 2, "firecracker": 3, "temper": 3, "pack": 3, "bargain": 2, "lure": 2, "wake": 2, "callback": 3, "sip": 4, "redtent": 2},
        "dawn": {"gryphon": 3, "musketeer": 2, "halberds": 2, "reliefguard": 3, "holdfast": 3, "mending": 2, "archive": 3, "relight": 2, "temper": 2, "firecracker": 3},
    }
    IN = {
        "storm": {"musketeer": 3, "capelet": 3, "prismweasel": 3, "lure": 3, "homesick": 3, "snuff": 3, "lullaby": 3, "relight": 3, "spring": 3, "fingers": 3, "holdfast": 3, "rattle": 3, "greenwolf": 3},
        "orchard": {"archive": 2, "holdfast": 2, "greenwolf": 3, "halberds": 3, "doorstone": 2, "firecracker": 3, "lure": 3, "homesick": 3, "lullaby": 3, "gryphon": 3, "downy": 3, "wake": 3, "snuff": 3, "temper": 3, "undertow": 3, "fingers": 3},
        "fen": {"dew": 3, "candle_eater": 3, "lullaby": 3, "snuff": 3, "homesick": 3, "relight": 3, "holdfast": 3, "firecracker": 3, "temper": 3, "undertow": 3, "fingers": 3, "mending": 3, "moonhouse": 3},
        "thieves": {"holdfast": 3, "mending": 3, "reliefguard": 3, "lullaby": 2, "snuff": 3, "firecracker": 3, "temper": 3, "moonhouse": 2, "bargain": 3, "eightlet": 3, "munch": 3, "musketeer": 3, "relight": 3, "sip": 3, "bookdrop": 3, "alleyreaper": 3, "deepbreath": 3, "acornguard": 3},
        "tent": {"homesick": 3, "lure": 2, "snuff": 3, "lullaby": 3, "sizzle": 3, "flitter": 3, "musketeer": 3, "windup": 3, "undertow": 3, "spring": 3, "relight": 3, "redtent": 2, "bellows": 3, "fingers": 3, "eightlet": 3, "moonhouse": 3, "greenwolf": 3},
        "dawn": {"sunfort": 3, "lamplighter": 3, "bellows": 3, "lure": 3, "homesick": 3, "lullaby": 3, "spring": 3, "snuff": 3, "undertow": 3, "sparkwright": 3, "wake": 3, "greenwolf": 3},
    }

if os.environ.get('SET') == '5':                   # narrow: what evened the pairings on Regular, asked of Hard
    OUT = {
        "storm": {"sparkwright": 2, "firecracker": 2, "indexowl": 2}, "orchard": {"spring": 2, "relight": 2, "acornguard": 2, "lamplighter": 2}, "fen": {"spring": 2, "lure": 2, "harvest": 2, "secondhelping": 2},
        "thieves": {"slipaway": 2, "lullaby": 2, "fingers": 2, "homesick": 2}, "tent": {"lure": 2, "temper": 2, "firecracker": 2, "callback": 2}, "dawn": {"temper": 2, "gryphon": 2, "firecracker": 2, "archive": 2},
    }
    IN = {
        "storm": {"lullaby": 2, "spring": 2, "prismweasel": 2}, "orchard": {"lure": 2, "temper": 2, "homesick": 2}, "fen": {"alleyreaper": 2, "temper": 2, "snuff": 2},
        "thieves": {"firecracker": 3, "lure": 2, "candle_eater": 2}, "tent": {"bellows": 2, "spring": 2, "lullaby": 2, "eightlet": 2}, "dawn": {"lamplighter": 2, "lullaby": 2, "bellows": 2},
    }


def _hit(c, n, which=0, part=None):                # how hard an attack strikes; ``part``: the number of what else it does
    def new(a): return replace(a, does=tuple(replace(d, n=n) if i == part else d for i, d in enumerate(a.does))) if part is not None else replace(a, hit=replace(a.hit, base=n) if isinstance(a.hit, C.Per) else n)
    return replace(c, attacks=tuple(new(a) if i == which else a for i, a in enumerate(c.attacks)))
def _power(c, when, n):                            # the number of its first power that happens ``when``
    ps = list(c.powers); i = next(i for i, p in enumerate(ps) if p.when == when); ps[i] = replace(ps[i], does=(replace(ps[i].does[0], n=n), *ps[i].does[1:])); return replace(c, powers=tuple(ps))
def H(deck, card, served, *other): return deck, card, lambda c, n: replace(c, health=n), served, *other
def A(deck, card, served, *other, which=0, part=None): return deck, card, lambda c, n: _hit(c, n, which, part), served, *other
def Q(deck, card, served, *other): return deck, card, lambda c, n: replace(c, attacks=(replace(c.attacks[0], cost=n), *c.attacks[1:])), served, *other   # what its attack asks for
def P(deck, card, when, served, *other): return deck, card, lambda c, n: _power(c, when, n), served, *other


# name: (whose, the card, what makes it, as served, other..). fit.py counts a number for the decks that hold the named card: here the deck's crystal, which never changes.
_N = {
    "Capelet's cloak": P("thieves", "capelet", "always", 2, 3), "Capelet's Health": H("thieves", "capelet", 5, 6), "Flitter's Health": H("thieves", "flitter", 4, 5),
    "Snitch's Health": H("thieves", "snitch", 4, 5), "Coinfang's Health": H("thieves", "coinfang", 9, 11), "Maskling's Health": H("thieves", "maskling", 9, 11),
    "Count Hush's Health": H("thieves", "hush", 13, 15), "Count Hush's blow": A("thieves", "hush", 6, 8), "Nobody's Health": H("thieves", "nobody", 13, 15),
    "Nobody's blow": A("thieves", "nobody", 6, 4), "Dreamthief's blow": A("thieves", "dreamthief", 3, 1),
    "Twinbough's Health": H("orchard", "twinbough", 10, 8), "Threesister's Health": H("orchard", "threesister", 16, 14), "Threesister's cure": A("orchard", "threesister", 2, 1, part=0),
    "Acornguard's thorns": P("orchard", "acornguard", "foe came", 2, 3), "Quiet Judge's blow": A("orchard", "judge", 4, 6),
    "Old Ruin's blow": A("tent", "oldruin", 8, 10), "Grand Finale's blow": A("tent", "finale", 8, 10), "Jack's blow": A("tent", "jack", 6, 7), "Jack's Health": H("tent", "jack", 7, 8),
    "Grand Finale's coming": P("tent", "finale", "grown", 3, 4), "Cackle's spite": P("tent", "cackle", "fall", 2, 1),
    "Monsoon Wyrm's blow": A("storm", "monsoon", 6, 8), "Monsoon Wyrm's rain": A("storm", "monsoon", 2, 1, part=0), "Skyfork's fork": A("storm", "skyfork", 2, 1, part=0),
    "Furnace Wyrm's blow": A("storm", "furnace", 5, 6), "Sizzle's Health": H("storm", "sizzle", 3, 4),
    "Rustguard's Health": H("fen", "rustguard", 10, 12), "Fenwarden's blow": A("fen", "fenwarden", 4, 5), "Mirewyrm's Health": H("fen", "mirewyrm", 15, 13), "Fen King's blow": A("fen", "fenking", 5, 4),
    # From here on the third set: what strikes one deck more than the others (who takes whose candles, /tmp/kineven/look.py).
    "Maskling's cost": Q("thieves", "maskling", 2, 3), "Coinfang's blow": A("thieves", "coinfang", 4, 5), "Moonwing's blow": A("thieves", "moonwing", 5, 6), "Moonwing's Health": H("thieves", "moonwing", 8, 10),
    "Jack's lesser blow": A("tent", "jack", 6, 5), "Old Ruin's Health": H("tent", "oldruin", 13, 15), "Grand Finale's Health": H("tent", "finale", 12, 14),
    "Stormchaser's blow": A("storm", "stormchaser", 3, 2), "Furnace Wyrm's Health": H("storm", "furnace", 12, 14),
    "Grandroot's Health": H("orchard", "grandroot", 18, 16), "Nightreader's blow": A("orchard", "nightreader", 2, 3),
    "Mirewyrm's blow": A("fen", "mirewyrm", 2, 1), "Webmother's blow": A("fen", "webmother", 4, 3), "Fen King's Health": H("fen", "fenking", 14, 16),
    "Helmbeak's blow": A("dawn", "helmbeak", 3, 2), "Gryphon's landing": P("dawn", "gryphon", "came", 2, 1), "Twinblade's landing": P("dawn", "twinblade", "came", 3, 2),
}
NUMBERS = {k: (CRYSTAL[d], *vals) for k, (d, card, make, *vals) in _N.items()}
MAKE = {k: (card, make) for k, (d, card, make, *vals) in _N.items()}
for k, (d, card, make, served, *_) in _N.items():
    x = make(CARDS[card], served); assert all(getattr(x, f) == getattr(CARDS[card], f) for f in ('health', 'attacks', 'powers')), f'{k} is not {served} as served'
_books = {}


def book(numbers):
    key = tuple(sorted(numbers.items()))
    if key not in _books:
        if len(_books) > 200: _books.clear()
        cards = dict(CARDS)
        for k, v in key:
            card, make = MAKE[k]; cards[card] = make(cards[card], v)
        _books[key] = C.Book(cards, HAUNTS)
    return _books[key]


def mind(level, seat, seed):
    """"hard", "hard:turns=40,deals=6", "regular", "quick" (the bots' own quick player), or "@hard": at the table's clock (counted in the process's own time)."""
    name, _, rest = level.lstrip('@').partition(':'); rng = random.Random(seed)
    if name == 'quick': return lambda st: Q.pick(st, rng), None
    e = {'hard': B.HARD, 'regular': B.REGULAR}[name]
    for x in filter(None, rest.split(',')):
        k, v = x.split('='); e = replace(e, **{k: (int(v),) if k == 'wins' else type(getattr(e, k))(float(v))})
    b = B.Bot(SEATS[seat], e, rng)
    if level[0] == '@': b.clock = patience.Patience(name)
    return b.move, b.clock


def play(seed, lists, numbers, first, level):
    if level.startswith('@'): patience.time = type('T', (), {'monotonic': staticmethod(time.process_time)})
    order = (first, 1 - first)                     # the first of the state's two sides begins: side i is the cloud's seat order[i]
    st = C.new_state(book(numbers), tuple([c for c, n in lists[s][1].items() for _ in range(n)] for s in order), seed)
    ms = [mind(level or 'hard', i, seed * 2 + 1 + i) for i in (0, 1)]; last = None; k = 0; t = time.process_time()
    while st.winner is None and st.turn < 140 and k < 3000:
        i = C.to_move(st)[0]; k += 1; move, clock = ms[i]
        if clock and i != last: clock.begin()
        last = i; C.do(st, move(st))
    return dict(w=None if st.winner is None else order[st.winner], turn=st.turn, empty=st.cause == 'the deck was empty', t=round(time.process_time() - t, 2))


for deck, x in DECKS.items():                      # four of a card at most, and what leaves is there
    assert all(x.get(c, 0) >= n for c, n in OUT[deck].items()) and all(x.get(c, 0) + n <= 4 and c in CARDS for c, n in IN[deck].items()), deck
