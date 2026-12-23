"""Magic for cloud.py and fit.py. SNAP names the frozen copy of the game it plays with (~/lab/mtg-design/snap.sh makes one, combat.py compiled)."""
import contextlib, io, gc, json, math, os, resource, sys, time
from collections import Counter
from dataclasses import replace
sys.path.insert(0, os.path.expanduser('~/lab/mtg-design/snap/') + os.environ.get('SNAP', 'g0'))
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R, bot as B, worth as W
    from src.ai.mtg.port import PORT
    from src.ai.core.uncollected import uncollected
    from src.cards import ALL_CARDS
    from src.decks.deck import DeckEntry
    from src.engine import mana, types
    from src.table.patience import SECONDS

# Two things the engine works out that no answer of it hangs on, a tenth of a match's time each: the hash of an enum in Python, and in
# "can this be paid at all" which of the lands the rest of the hand would miss.
if 0:
  for _enum in (types.CardType, types.EventType, types.ZoneType, types.Color, types.ManaType if hasattr(types, 'ManaType') else mana.ManaType): _enum.__hash__ = object.__hash__
_can_cast, _wanted_after, _only = mana.ManaSystem.can_cast, mana.ManaSystem._wanted_after, [False]
def _quick_can_cast(self, *a, **k):
    _only[0] = True
    try: return _can_cast(self, *a, **k)
    finally: _only[0] = False
if 0: mana.ManaSystem.can_cast = _quick_can_cast
if 0: mana.ManaSystem._wanted_after = lambda self, player, sources, card: {id(s): 0. for s in sources} if _only[0] else _wanted_after(self, player, sources, card)

SHORT = {'azorius': 'Azorius', 'mono_red': 'Red', 'landfall': 'Landfall', 'golgari': 'Golgari', 'ub_netdeck': 'Dimir', 'izzet_lessons': 'Izzet', 'jeskai': 'Jeskai', 'simic': 'Simic'}
IDS = {name: next(d for d in R._decks() if part in d) for part, name in SHORT.items()}
DECKS = {name: {e.card_name: e.quantity for e in R._decks()[d].mainboard} for name, d in IDS.items()}
BASICS = {'Island', 'Mountain', 'Plains', 'Swamp', 'Forest'}
GIVEN = float(os.environ.get('GIVEN') or 0)           # a match is broken off, won, for whoever has been so far ahead by the bot's own sum three turns running (0: played out)
NUMBERS = {}                                       # printed cards: no number is ever changed
OUT, IN = {}, {}
if os.environ.get('CHOICES'): exec(open(os.environ['CHOICES']).read())     # a file that sets OUT and IN


class Clock:
    """The table's clock (src/table/patience.py) on this process's own time: the machine is shared."""
    def __init__(self, level): self.s = SECONDS[level]; self.begin()
    def begin(self): self.since = time.process_time()
    def __call__(self): return self.s * math.expm1(min((time.process_time() - self.since) / self.s, 99))


def mind(level):
    """"hard", "regular", "hard:nodes=24,width=2"; with the table's clock."""
    name, _, rest = level.partition(':'); t = B.TIERS[name]
    for x in filter(None, rest.split(',')):
        k, v = x.split('='); now = getattr(t, k); t = replace(t, **{k: v == '1' if isinstance(now, bool) else tuple(int(y) for y in v.split('/')) if isinstance(now, tuple) else type(now)(float(v))})
    return name, t


def play(seed, lists, numbers, first, level):
    """The first seat of the core begins; ``first`` says which of the two decks that is."""
    resource.setrlimit(resource.RLIMIT_AS, (3 << 30, resource.getrlimit(resource.RLIMIT_AS)[1]))
    order = [lists[first], lists[1 - first]]; ids = []
    for deck, cards in order:
        R._decks()[IDS[deck]].mainboard[:] = [DeckEntry(card_name=c, quantity=n) for c, n in cards.items() if n]; ids.append(IDS[deck])
    name, tier = mind(level or 'hard')
    with uncollected():
        m = R.build_match(seed, *ids, R.BOTS[name](seed, ids[0]), R.BOTS[name](seed + 7, ids[1])); g = m.game; seats = list(m.bots); clocks = {}
        for s, bot in m.bots.items(): bot.clock = clocks[s] = Clock(name); bot.tier = tier
        gc.collect(); gc.freeze(); PORT.start(g); n = 0; t0 = time.process_time(); slow = 0.; last = None; said = []; ahead = [0, 0]; given = None
        while (d := PORT.decision(g)) is not None and n < 3000 and g.state.turn_number < 80:
            n += 1
            if n % 150 == 0: gc.collect()
            if d.seat != last: clocks[d.seat].begin(); last = d.seat
            if d.kind == 'main' and (not said or said[-1][0] != g.state.turn_number):      # what the position is worth to the first seat, once a turn
                me = seats.index(d.seat); v = W.value(g, W.Eye.of(g, d.seat)) * (1 - 2 * me); said.append([g.state.turn_number, round(v, 1), round(time.process_time() - t0, 1)])
                for i, sign in ((0, 1), (1, -1)): ahead[i] = ahead[i] + 1 if v * sign >= GIVEN else 0
                if GIVEN and max(ahead) >= 3: given = ahead.index(max(ahead)); break       # so far ahead for three turns running: it is won
            t = time.process_time(); act = m.bots[d.seat].decide(g, d, PORT); slow = max(slow, time.process_time() - t); r = PORT.apply(g, act)
            if not r.ok: raise RuntimeError(f'refused {act.id} {act.label} {r.reason}')
        o = PORT.outcome(g); st = g.state; w = given if given is not None else None if o is None or o.winner is None else seats.index(o.winner); casts = R.casts(m); seen = []
        for s, (deck, cards) in zip(seats, order):
            left = Counter(st.objects[i].name for i in st.zones['library_' + s].objects); seen.append({c: k - left[c] for c, k in cards.items() if k > left[c]})
        hand = [[st.objects[i].name for i in st.zones['hand_' + s].objects] for s in seats]; there = R.in_play(m); life = [st.players[s].life for s in seats]
        gc.unfreeze()
    if first: casts, seen, hand, there, life = (x[::-1] for x in (casts, seen, hand, there, life)); said = [[a, -b, c] for a, b, c in said]
    return dict(w=None if w is None else w ^ first, by=o and o.cause, turn=st.turn_number, t=round(time.process_time() - t0, 1), slow=round(slow, 1), k=n, life=life, seen=seen, casts=casts, hand=hand, play=there, said=said, given=given is not None)


for deck in OUT:
    x = DECKS[deck]; bad = [c for c, n in OUT[deck].items() if x.get(c, 0) < n] + [c for c, n in IN[deck].items() if c not in ALL_CARDS or c not in BASICS and x.get(c, 0) + n > 4]
    if bad: print(f'{deck}: OUT and IN do not fit the list served now: {bad}', file=sys.stderr)
