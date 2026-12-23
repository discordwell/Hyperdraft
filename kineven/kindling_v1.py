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
    "thieves": {"snitch": 2, "candle_eater": 2, "undertow": 2, "lure": 2, "homesick": 2, "wake": 2, "callback": 2, "slipaway": 2, "fingers": 2, "prismweasel": 1, "indexowl": 1, "pourover": 1},
    "tent": {"alleyreaper": 2, "firecracker": 2, "temper": 2, "pack": 2, "bargain": 2, "lure": 2, "wake": 2, "callback": 2, "sip": 2},
    "dawn": {"gryphon": 2, "musketeer": 2, "halberds": 2, "reliefguard": 2, "holdfast": 2, "mending": 2, "archive": 2, "relight": 2, "temper": 2, "firecracker": 2},
}
IN = {
    "storm": {"musketeer": 2, "prismweasel": 2, "capelet": 2, "bellows": 1, "bookdrop": 1, "lure": 0},
    "orchard": {"greenwolf": 2, "halberds": 2, "doorstone": 2, "archive": 2, "holdfast": 2, "petal": 2},
    "fen": {"candle_eater": 2, "petal": 2, "lullaby": 2, "snuff": 2, "homesick": 2, "dew": 2},
    "thieves": {"capelet": 1, "eightlet": 2, "alleyreaper": 2, "sip": 2, "lullaby": 2, "moonhouse": 2, "snuff": 2, "deepbreath": 2, "bargain": 2},
    "tent": {"redtent": 2, "musketeer": 2, "candle_eater": 2, "homesick": 2, "snuff": 2, "lullaby": 2, "eightlet": 2, "emberchick": 2},
    "dawn": {"sunfort": 2, "lamplighter": 2, "bellows": 2, "pack": 2, "doorstone": 1, "quillkit": 2},
}
IN = {d: {c: n for c, n in x.items() if n} for d, x in IN.items()}


def _with(card, **new): return replace(CARDS[card], **new)
def _hit(card, n, which=0): return _with(card, attacks=tuple(replace(a, hit=n) if i == which else a for i, a in enumerate(CARDS[card].attacks)))
def _power(card, when, n):                         # the number of its first power that happens ``when``
    ps = list(CARDS[card].powers); i = next(i for i, p in enumerate(ps) if p.when == when); ps[i] = replace(ps[i], does=(replace(ps[i].does[0], n=n), *ps[i].does[1:])); return _with(card, powers=tuple(ps))
def _health(card): return lambda n: _with(card, health=n)


# name: (whose, the card, as served, other.., what makes it). fit.py counts a number for the decks that hold the named card: here the deck's crystal, which never changes.
_N = {
    "Capelet's Health": ("thieves", "capelet", _health("capelet"), 5, 6), "Capelet's cloak": ("thieves", "capelet", lambda n: _power("capelet", "always", n), 2, 3),
    "Flitter's Health": ("thieves", "flitter", _health("flitter"), 4, 5), "Snitch's Health": ("thieves", "snitch", _health("snitch"), 4, 5),
    "Moonwing's Health": ("thieves", "moonwing", _health("moonwing"), 8, 10), "Coinfang's Health": ("thieves", "coinfang", _health("coinfang"), 9, 11),
    "Maskling's Health": ("thieves", "maskling", _health("maskling"), 9, 11), "Dreamthief's Health": ("thieves", "dreamthief", _health("dreamthief"), 8, 10),
    "Count Hush's Health": ("thieves", "hush", _health("hush"), 13, 15), "Nobody's Health": ("thieves", "nobody", _health("nobody"), 13, 15),
    "Count Hush's blow": ("thieves", "hush", lambda n: _hit("hush", n), 6, 8), "Nobody's blow": ("thieves", "nobody", lambda n: _hit("nobody", n), 6, 8),
    "Twiglet's Health": ("orchard", "twiglet", _health("twiglet"), 6, 5), "Twinbough's Health": ("orchard", "twinbough", _health("twinbough"), 10, 8),
    "Threesister's Health": ("orchard", "threesister", _health("threesister"), 16, 14), "Grandroot's Health": ("orchard", "grandroot", _health("grandroot"), 18, 16),
    "Acornguard's thorns": ("orchard", "acornguard", lambda n: _power("acornguard", "foe came", n), 2, 1),
    "Ringmistress's Health": ("tent", "ringmistress", _health("ringmistress"), 7, 8), "Jack's Health": ("tent", "jack", _health("jack"), 7, 8),
    "Old Ruin's Health": ("tent", "oldruin", _health("oldruin"), 13, 15), "Grand Finale's Health": ("tent", "finale", _health("finale"), 12, 14),
    "Helmbeak's blow": ("dawn", "helmbeak", lambda n: _hit("helmbeak", n), 3, 2), "Gryphon's landing": ("dawn", "gryphon", lambda n: _power("gryphon", "came", n), 2, 1),
    "Twinblade's landing": ("dawn", "twinblade", lambda n: _power("twinblade", "came", n), 3, 2), "Highsun's Health": ("dawn", "highsun", _health("highsun"), 12, 10),
}
NUMBERS = {k: (CRYSTAL[d], *vals) for k, (d, card, make, *vals) in _N.items()}
MAKE = {k: (card, make) for k, (d, card, make, *vals) in _N.items()}
for k, (d, card, make, served, *_) in _N.items():
    x = make(served); assert all(getattr(x, f) == getattr(CARDS[card], f) for f in ('health', 'attacks', 'powers')), f'{k} is not {served} as served'
_books = {}


def book(numbers):
    key = tuple(sorted(numbers.items()))
    if key not in _books:
        if len(_books) > 200: _books.clear()
        cards = dict(CARDS)
        for k, v in key:
            card, make = MAKE[k]; new = make(v); cards[card] = replace(cards[card], **{f: getattr(new, f) for f in ('health', 'attacks', 'powers') if getattr(new, f) != getattr(CARDS[card], f)})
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
    assert all(x.get(c, 0) >= n for c, n in OUT[deck].items()) and all(x.get(c, 0) + n <= 4 and c in CARDS for c, n in IN[deck].items()) and not set(OUT[deck]) & set(IN[deck]), deck
