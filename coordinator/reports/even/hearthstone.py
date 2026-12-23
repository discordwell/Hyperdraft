"""Nine Fires (hearthstone) for cloud.py and fit.py. SNAP names the frozen, compiled copy of the game it plays with (~/lab/nine-even/snap.sh makes one)."""
import dataclasses, os, random, resource, sys, time
from pathlib import Path
HERE = os.path.expanduser('~/lab/nine-even/snap/') + os.environ.get('SNAP', 'e0')
sys.path.insert(0, HERE)
from src.cards.hearth import decks as D
from src.engine import hearthstone_core as K
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.judge import Judge

DECKS = {c: dict(D.LISTS[c]) for c in sorted(D.LISTS)}
# "card.what": (card, served, other): its cost, Attack (atk) or health (hp)
NUMBERS = {k: (k.split('.')[0], getattr(K.CARDS[k.split('.')[0]], k.split('.')[1]), int(v)) for k, v in (x.split('=') for x in os.environ.get('NUMBERS', '').split())}
# What makes a deck what it is never leaves it. Everything else may, for any card of the class or for everybody that it holds fewer than two of.
SOUL = {c: set(x.split()) for c, x in {
    "Druid": "sapling_rite spring_rain forest_kirin awaken green_star the_woods_walk petal_beast shape_walker",
    "Hunter": "snare ambush jaws beetle_keeper beast_friend red_hunter pack_mother old_tracker horned_king pack_leader",
    "Mage": "echo mirror_twin moon_queen falling_star scroll_keeper star_charts sky_dancer",
    "Paladin": "loyal_hound banner_bearer muster candle_priestess drill_captain field_marshal castle_lord fox_guard",
    "Priest": "ash_reader soul_theft mercy_turned call_back ash_speaker whisper morning_star open_heart bell_ringer",
    "Rogue": "sleight grandmaster strike_force night_smuggler lone_shadow throat_cutter roof_runner twin_knives",
    "Shaman": "thunder_bolt five_stars tide_dragon tide_walker sun_shaman four_winds clear_sky wind_drummer",
    "Warlock": "feed_the_fire blood_rite burning_mare last_fire demon_gate all_burns ash_fiend",
    "Warrior": "smelt shield_rush forge_maiden pour ember_blade forge_master last_one_standing anvil_brute",
}.items()}
NEVER = {}                                          # deck: cards that never come in
OUT = {c: {k: n - (n > 1 and K.CARDS[k].cls != 'Neutral') for k, n in x.items() if k not in SOUL[c]} for c, x in DECKS.items()}      # of two copies of a card of the class one stays
IN = {c: {k: 2 - x.get(k, 0) for k, d in K.CARDS.items() if d.cls in (c, "Neutral") and d.kind in ("minion", "spell", "weapon") and not d.token
          and x.get(k, 0) < 2 and k not in NEVER.get(c, ())} for c, x in DECKS.items()}
if os.environ.get('CHOICES'):                       # a narrower list: {deck: [{card: copies out}, {card: copies in}]}
    import json
    for c, (o, i) in json.load(open(os.environ['CHOICES'])).items(): OUT[c], IN[c] = o, i
JUDGES = {}


def mind(level, seat, seed):
    """"hard", "guide" (Hard with guide.json), "regular", each with settings of its Level: "guide:tries=20"."""
    name, _, rest = level.partition(':'); lv = B.LEVELS['regular' if name == 'regular' else 'hard']
    for x in filter(None, rest.split(',')):
        k, v = x.split('='); lv = dataclasses.replace(lv, **{k: type(getattr(lv, k))(float(v))})
    file = 'guide.json' if name == 'guide' else 'judge.json'
    if file not in JUDGES: JUDGES[file] = Judge.load(Path(HERE) / 'src/ai/hearthstone' / file)
    return B.Bot(seat, lv, random.Random(seed), JUDGES[file])


def play(seed, lists, numbers, first, level):
    """``level`` "a/b": seat 0 plays as a and seat 1 as b."""
    resource.setrlimit(resource.RLIMIT_AS, (1 << 30, resource.getrlimit(resource.RLIMIT_AS)[1]))
    old = [(K.CARDS[NUMBERS[k][0]], ways(k, v)) for k, v in numbers.items()]; back = [(d, f, getattr(d, f)) for d, new in old for f in new]
    for d, new in old:
        for f, v in new.items(): setattr(d, f, v)
    try:
        g = K.new_game(tuple(K.Deck(c, tuple(k for k, n in x.items() for _ in range(n))) for c, x in lists), seed, first)
        a, _, b = (level or 'hard').partition('/'); bots = [mind((a, b or a)[i], i, seed * 7 + i) for i in (0, 1)]; spent, most, turns, sum_ = [0, 0], [0, 0], [0, 0], [0, 0]
        last = None; now = 0.; keep = [None, None]; burn = [None, None]; used = [[], []]; key = {c.id: c.key for x in g.sides for c in (*x.hand, *x.deck)}
        while not g.over and g.turn < 120:
            i = g.seat
            if (g.turn, g.active) != last: last = (g.turn, g.active); now = 0.; turns[g.active] += 1
            t = time.process_time(); mv = bots[i].move(g); t = time.process_time() - t; sum_[i] += t
            if i == g.active: now += t; most[i] = max(most[i], now)
            if mv.kind == 'done': keep[i] = [c.key for c in g.sides[i].hand if c.id not in g.tossed]
            if mv.kind == 'burn' and burn[i] is None: burn[i] = key.get(mv.src)
            if mv.kind == 'play': used[i].append(key.get(mv.src, '?'))
            g.blind = False; g.do(mv)
        return dict(w=g.winner, turn=g.turn, how=g.cause, s=[round(x, 2) for x in sum_], top=[round(x, 2) for x in most], turns=turns, keep=keep, burn=burn, used=used)
    finally:
        for d, f, v in back: setattr(d, f, v)


def ways(name, v):
    """What of its card a number changes."""
    return {name.split('.')[1]: v}
