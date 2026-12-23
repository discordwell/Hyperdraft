"""Yu-Gi-Oh! for cloud.py and fit.py. SNAP names the frozen, compiled copy of the game it plays with (~/lab/ygo/even/snap.sh makes one)."""
import os, random, sys, time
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
OUT = {
    "Warriors": {"The A. Forces": 2, "Command Knight": 2, "Elemental HERO Wildheart": 2, "Warrior Lady of the Wasteland": 2, "Goblin Attack Force": 2,
                 "Don Zaloog": 2, "Sakuretsu Armor": 2, "Bottomless Trap Hole": 2, "Smashing Ground": 2},
    "Goat Control": {"Sakuretsu Armor": 2, "Dekoichi the Battlechanted Locomotive": 2, "Spirit Reaper": 2, "Magician of Faith": 2, "Nobleman of Crossout": 2,
                     "Metamorphosis": 1, "Scapegoat": 1, "Man-Eater Bug": 1, "Solemn Judgment": 1, "Bottomless Trap Hole": 1},
    "Monarchs": {"Mystic Tomato": 2, "Gravekeeper's Guard": 2, "Dekoichi the Battlechanted Locomotive": 2, "Soul Exchange": 2, "Enemy Controller": 2,
                 "Brain Control": 2, "Raiza the Storm Monarch": 2},
    "Burn": {"Des Koala": 2, "Giant Germ": 2, "Solar Flare Dragon": 2, "Dimension Wall": 2, "Chain Strike": 2, "Poison of the Old Man": 2, "Stealth Bird": 1,
             "Lava Golem": 1, "Just Desserts": 1, "Secret Barrel": 1, "Ojama Trio": 1, "Wave-Motion Cannon": 1},
    "Dragons": {"Cards of Consonance": 2, "Trade-In": 2, "Ancient Rules": 2, "Decoy Dragon": 2, "Stamping Destruction": 2, "Masked Dragon": 2, "Blizzard Dragon": 2,
                "Spear Dragon": 2, "Dragon's Mirror": 1},
}
IN = {
    "Warriors": {"Blade Knight": 2, "Obnoxious Celtic Guard": 2, "Mataza the Zapper": 2, "Mystic Swordsman LV2": 2, "Amazoness Swords Woman": 2,
                 "My Body as a Shield": 2, "Enemy Controller": 2, "Nobleman of Crossout": 1, "Smashing Ground": 1, "Bottomless Trap Hole": 1},
    "Goat Control": {"Dust Tornado": 2, "Enemy Controller": 2, "Smashing Ground": 2, "Tsukuyomi": 2, "Blade Knight": 2, "Mystic Swordsman LV2": 2, "Cannon Soldier": 2},
    "Monarchs": {"Cyber Dragon": 2, "Smashing Ground": 2, "Compulsory Evacuation Device": 2, "Nobleman of Crossout": 2, "Dust Tornado": 2, "Magician of Faith": 2,
                 "Caius the Shadow Monarch": 1, "Thestalos the Firestorm Monarch": 1},
    "Burn": {"Marshmallon": 2, "Cannon Soldier": 2, "Nightmare Wheel": 2, "Compulsory Evacuation Device": 2, "Sakuretsu Armor": 2, "Book of Moon": 2, "Waboku": 2},
    "Dragons": {"Smashing Ground": 2, "Sakuretsu Armor": 2, "Bottomless Trap Hole": 2, "Exploder Dragon": 2, "Enemy Controller": 2, "Mystical Space Typhoon": 2,
                "Nobleman of Crossout": 2, "Luster Dragon": 1, "Lightning Vortex": 1},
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
    d = Y.new_duel(tuple((tuple(c for c, n in x.items() for _ in range(n)), EXTRA[deck]) for deck, x in lists), seed, first, (0, 1))
    ms = [mind(level or 'hard', seed * 2 + 1 + i) for i in (0, 1)]; t = time.process_time(); k = 0
    while d.over is None and d.turn < 150 and k < 4000: Y.take(d, ms[d.ask.seat](d)); d.log = []; k += 1
    return dict(w=d.over[0] if d.over else None, turn=d.turn, how=d.over[1] if d.over else 'cap', t=round(time.process_time() - t, 2))


for deck, x in DECKS.items():                      # three of a card at most, and what leaves is there
    assert all(x.get(c, 0) >= n for c, n in OUT[deck].items()) and all(x.get(c, 0) + n <= 3 and c in Y.CARDS for c, n in IN[deck].items()), deck
