"""Clankers for cloud.py and fit.py. SNAP names the frozen, compiled copy of the game it plays with (~/lab/clankers-even/build.sh makes one)."""
import os, random, sys, time
from collections import Counter
from dataclasses import replace
sys.path.insert(0, os.path.expanduser('~/lab/clankers-even/cc/') + os.environ.get('SNAP', 'x6'))
from src.engine import clankers_core as C
from src.ai.clankers import bot as B, judge as J
from src.table import patience
patience.time = type('T', (), {'monotonic': staticmethod(time.process_time)})  # the table's clock, counted in this process's own time

SERVED = {d.id: d for d in list(C.decks().values())}
DECKS = {k: dict(Counter(d.cards)) for k, d in SERVED.items()}
OUT = {
    "forge": {"Heavy Assembly": 1, "Apex Coilgun": 1, "Big Swing": 1, "Carbon-Steel Drudge": 1, "Tungsten Carapace": 1, "Salvager-7": 1},
    "bulwark": {"Containment Lining": 1, "Riot Baton": 1, "Reactive Shielding": 2, "Bunker Cradle": 1, "Vault Chassis": 1, "Riot Mortar": 1, "Counterweight Walker": 1, "Sentinel Crane": 1, "Embankment": 1},
    "ethos": {"Scrap Salvo": 1, "Reroute Power": 1, "Subroutine Cascade": 1, "Heuristic Loop": 1},
    "mirth": {"Whirring Initiate": 1, "Mass-Production Line": 1, "Hum-Swarm Alpha": 1, "Sparkbot": 1, "Joybomb": 1, "Linked Crawler": 1, "Affection-Bot": 1},
}
IN = {
    "forge": {"Hammer-On": 1, "Sacrificial Plating": 1, "Buzzsaw Arm": 1, "Compounding Buttress": 1, "Forge-Cannon": 1},
    "bulwark": {"Repair Subroutine": 1, "Containment Recall": 1, "Containment Baffle": 1, "Bastion Frame": 1, "Workshop Sprinkler": 1, "Burnout Protocol": 1, "Stunner Arm": 1, "Containment Sergeant": 1},
    "ethos": {"Soft-Cycle Ridge": 1, "Logic Buffer": 1, "Heuristic Sentry": 1, "Decoder Spike": 1},
    "mirth": {"Swarm Surge": 1, "Tickle-Saw": 1, "Crowd Marcher": 1, "Quickforge Drudge": 1, "Joyful Walker": 1, "Scout Drone": 1},
}
NUMBERS = {
    "Containment Sergeant's cost": ("Containment Sergeant", 3, 2), "Workshop Sprinkler's cost": ("Workshop Sprinkler", 2, 3), "Workshop Sprinkler's water": ("Workshop Sprinkler", "4", "3", "5"),
    "Forge-Cannon's cost": ("Forge-Cannon", 4, 3), "Mass-Production Line's cost": ("Mass-Production Line", 2, 3), "Quickforge Drudge's cost": ("Quickforge Drudge", 3, 4), "Smelter Frame's body": ("Smelter Frame", 6, 7),
}
PLAIN = {c: C.card(c) for c in list(C.catalog())}


def level(text):
    """"regular", "hard:tries=30", "quicker", or "@hard": with the table's clock."""
    name, _, rest = text.lstrip('@').partition(':'); lv = getattr(B, name.upper())
    for x in filter(None, rest.split(',')):
        k, v = x.split('='); lv = replace(lv, **{k: v == '1' if isinstance(getattr(lv, k), bool) else type(getattr(lv, k))(float(v))})
    return lv, patience.Patience(name) if text[0] == '@' else None


def play(seed, lists, numbers, first, how):
    how = how or 'quicker'
    for c in {NUMBERS[k][0] for k in NUMBERS}:
        w = numbers.get(k) if (k := c + "'s water") in NUMBERS else None; d = PLAIN[c]
        if c == 'Workshop Sprinkler': w = w or NUMBERS[k][1]; d = replace(d, on={**{x: y for x, y in d.on.items() if x not in ('water', 'refills')}, 'water': int(w.strip('r')), **({'refills': 1} if 'r' in w else {})})
        C._CARDS[c] = replace(d, **{k.split()[-1]: v for k, v in numbers.items() if NUMBERS[k][0] == c and not k.endswith(' water')}); J._EXTRA.pop(c, None); J._PIECE.pop(c, None)
    judge = J.learned() if numbers else B.JUDGE
    order = [lists[first], lists[1 - first]]        # who begins sits on the first seat of the core
    for i, (deck, cards) in enumerate(order): C.DECKS[f'@{i}'] = replace(SERVED[deck], cards=tuple(c for c, n in cards.items() for _ in range(n)))
    s = C.new_game(seed, '@0', '@1'); s.log = None
    for i in (0, 1): del C.DECKS[f'@{i}']
    bots, clocks = [], []
    for i in (0, 1):
        lv, clock = level(how); b = B.Bot(C.SEATS[i], lv, random.Random(seed * 2 + 1 + i), judge); b.clock = clock; bots.append(b); clocks.append(clock)
    played = [Counter(), Counter()]; seen = [Counter(s.names[x].name for x in q.hand) for q in s.seats]; keep = [None, None]; snap = []; last = None; k = 0; t0 = time.process_time(); longest = 0.
    while (who := C.to_move(s)) is not None and k < 4000:
        i = who[0]; k += 1
        if i != last and clocks[i]: clocks[i].begin()
        last = i
        if who[1] == 'main' and (not snap or snap[-1][0] != s.turn):
            snap.append([s.turn, *[[q.life, sum(C.powers(s, j)), sum(C.body(r) for r in q.floor), len(q.floor)] for j, q in enumerate(s.seats)]])
        t = time.process_time(); m = bots[i].move(s); longest = max(longest, time.process_time() - t)
        if m[0] in ('build', 'weld', 'run', 'set up'): played[i][s.names[m[1]].name] += 1
        if m[0] == 'keep': keep[i] = [s.names[x].name for x in s.seats[i].hand]
        old = [set(q.hand) for q in s.seats]; C.do(s, m)
        for j in (0, 1): seen[j].update(s.names[x].name for x in s.seats[j].hand if x not in old[j])
    w = s.winner
    if first: played.reverse(); seen.reverse(); keep.reverse(); snap = [[a, c, b] for a, b, c in snap]
    return dict(w=None if w is None else w ^ first, turn=s.turn, cause=s.cause, t=round(time.process_time() - t0, 2), longest=round(longest, 2), k=k, life=[q.life for q in (s.seats[::-1] if first else s.seats)], played=[dict(x) for x in played], seen=[dict(x) for x in seen], keep=keep, snap=snap)
