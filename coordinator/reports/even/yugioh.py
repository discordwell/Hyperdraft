"""Yu-Gi-Oh! for cloud.py and fit.py. SNAP names the frozen, compiled copy of the game it plays with (~/lab/ygo/even/snap.sh makes one)."""
import os, random, resource, sys, time
from collections import Counter
from dataclasses import replace
sys.path.insert(0, os.path.expanduser('~/lab/ygo/even/snap/') + os.environ.get('SNAP', 'g0'))
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS as SERVED
from src.ai.yugioh import bot as B, sense as S

EXTRA = {d.name: d.extra for d in SERVED.values()}
DECKS = {d.name: dict(Counter(d.main)) for d in SERVED.values()}
NUMBERS = {}                                       # printed cards: no number is ever changed
# Two copies of a card move at a time, which tells four times as much as one. Of a card that the served decks hold only one of
# (Pot of Greed, Mirror Force, Black Luster Soldier ..) or that the lists of 2005 held at one (Lightning Vortex) no deck gets a second.
# These are the choices of the second cloud: those that point the right way. The first (~/lab/ygo/even/yugioh.c1.py) had 9 out and 8 in for
# every deck, half of each two copies; wide.py beside it is a scan of all cards that might fit, at Regular.
OUT = {
    "Warriors": {"Don Zaloog": 2, "Warrior Lady of the Wasteland": 2, "Elemental HERO Wildheart": 1},
    "Goat Control": {"Sakuretsu Armor": 2, "Solemn Judgment": 1, "Bottomless Trap Hole": 1, "Man-Eater Bug": 1, "Spirit Reaper": 1},
    "Monarchs": {"Raiza the Storm Monarch": 1, "Cyber Dragon": 1, "Mobius the Frost Monarch": 1, "Brain Control": 1, "Mystic Tomato": 1},
    "Burn": {"Just Desserts": 1, "Giant Germ": 2, "Dimension Wall": 2, "Chain Strike": 2, "Stealth Bird": 1},
    "Dragons": {"Decoy Dragon": 2, "Stamping Destruction": 2, "Exploder Dragon": 1, "Dragon's Mirror": 1},
}
IN = {
    "Warriors": {"Smashing Ground": 1, "Sakuretsu Armor": 1, "Nobleman of Crossout": 1, "Bottomless Trap Hole": 1, "Elemental HERO Stratos": 1},
    "Goat Control": {"Blade Knight": 2, "Magician of Faith": 1, "Dekoichi the Battlechanted Locomotive": 1, "Cannon Soldier": 2},
    "Monarchs": {"Enemy Controller": 1, "Soul Exchange": 1, "Compulsory Evacuation Device": 2, "Magician of Faith": 1, "Smashing Ground": 2},
    "Burn": {"Cannon Soldier": 2, "Sakuretsu Armor": 2, "Compulsory Evacuation Device": 2, "Book of Moon": 1},
    "Dragons": {"Nobleman of Crossout": 2, "Trade-In": 1, "Ancient Rules": 1, "Luster Dragon": 1, "Spear Dragon": 1},
}


def mind(level, seed):
    """"hard", "hard:tries=60,sees=500", "regular", "quick" (the bots' own quick player), or "@hard": with the table's clock."""
    rng = random.Random(seed)
    if level == 'quick': return lambda d: S.quick(d, rng)
    name, _, rest = level.lstrip('@').partition(':'); m = {'hard': B.HARD, 'regular': B.REGULAR}[name]; ceiling = B.CEILING[m]
    for x in filter(None, rest.split(',')):
        k, v = x.split('='); m = replace(m, **{k: v == '1' if isinstance(getattr(m, k), bool) else type(getattr(m, k))(float(v))})
    if level[0] != '@': return lambda d: B.think(d, d.ask.seat, rng, m)
    def on_time(d):
        end = time.process_time() + ceiling; return B.think(d, d.ask.seat, rng, m, lambda: time.process_time() >= end)
    return on_time


def play(seed, lists, numbers, first, level):
    resource.setrlimit(resource.RLIMIT_AS, (1 << 30, resource.getrlimit(resource.RLIMIT_AS)[1]))      # a match that never ends breaks and does not eat the machine
    d = Y.new_duel(tuple((tuple(c for c, n in x.items() for _ in range(n)), EXTRA[deck]) for deck, x in lists), seed, first, (0, 1))
    ms = [mind(level or 'hard', seed * 2 + 1 + i) for i in (0, 1)]; t = time.process_time(); k = 0
    while d.over is None and d.turn < 150 and k < 4000: Y.take(d, ms[d.ask.seat](d)); d.log = []; k += 1
    return dict(w=d.over[0] if d.over else None, turn=d.turn, how=d.over[1] if d.over else 'cap', t=round(time.process_time() - t, 2))


for deck, x in DECKS.items():                      # three of a card at most, and what leaves is there
    if not (all(x.get(c, 0) >= n for c, n in OUT[deck].items()) and all(x.get(c, 0) + n <= 3 and c in Y.CARDS for c, n in IN[deck].items())):
        print(f'{deck}: OUT and IN do not fit the list served now (they were written for a33bf518c)', file=sys.stderr)
