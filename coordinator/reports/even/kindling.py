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
OUT, IN = {}, {}
NUMBERS = {}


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
    st = C.new_state(BOOK, tuple([c for c, n in lists[s][1].items() for _ in range(n)] for s in order), seed)
    ms = [mind(level or 'hard', i, seed * 2 + 1 + i) for i in (0, 1)]; last = None; k = 0; t = time.process_time()
    while st.winner is None and st.turn < 140 and k < 3000:
        i = C.to_move(st)[0]; k += 1; move, clock = ms[i]
        if clock and i != last: clock.begin()
        last = i; C.do(st, move(st))
    return dict(w=None if st.winner is None else order[st.winner], turn=st.turn, empty=st.cause == 'the deck was empty', t=round(time.process_time() - t, 2))
