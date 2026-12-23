"""Clankers for cloud.py and fit.py. SNAP names the frozen, compiled copy of the game it plays with (~/lab/clankers-even/build.sh makes one)."""
import os, random, sys, time
from collections import Counter
from dataclasses import replace
sys.path.insert(0, os.path.expanduser('~/lab/clankers-even/cc/') + os.environ.get('SNAP', 's0'))
from src.engine import clankers_core as C
from src.ai.clankers import bot as B, judge as J
from src.table import patience
patience.time = type('T', (), {'monotonic': staticmethod(time.process_time)})  # the table's clock, counted in this process's own time

SERVED = {d.id: d for d in list(C.decks().values())}
DECKS = {k: dict(Counter(d.cards)) for k, d in SERVED.items()}
OUT = {
    "forge": {"Foundryman": 2, "Heavy Assembly": 1, "Salvager-7": 1, "Hammer-On": 1, "Apex Hulk": 1, "Tungsten Walker": 1, "Anvil Drone": 1, "Reactor Shell": 1},
    "bulwark": {"Stunner Arm": 1, "Bunker Cradle": 1, "Repair Subroutine": 1, "Riot Baton": 1, "Reactive Shielding": 1, "Containment Lining": 1, "Vault Chassis": 1},
    "ethos": {"Scrap Salvo": 1, "Reroute Power": 1, "Subroutine Cascade": 1, "Heuristic Lance": 1},
}
IN = {
    "forge": {"Carbon-Steel Drudge": 1, "Sacrificial Plating": 1, "Tungsten Carapace": 1, "Lugnut Cradle": 1, "Buzzsaw Arm": 1, "BUZZSAW MK-III": 1, "Apex Coilgun": 1, "Big Swing": 1},
    "bulwark": {"Containment Recall": 1, "Containment Baffle": 1, "Sentinel Crane": 1, "Burnout Protocol": 1, "Coolant Cradle": 1, "Vault Bracer": 1, "Bastion Frame": 1},
    "ethos": {"Soft-Cycle Ridge": 1, "Logic Buffer": 1, "Heuristic Sentry": 1},
}
NUMBERS = {   # "Card's cost": ("Card", served, other, ..): the last word is a field of the card
    "Foundryman's cost": ("Foundryman", 4, 3), "Foundryman's body": ("Foundryman", 8, 7), "Tungsten Carapace's cost": ("Tungsten Carapace", 3, 2), "Heavy Assembly's cost": ("Heavy Assembly", 5, 4),
    "Apex Hulk's cost": ("Apex Hulk", 6, 5), "Carbon-Steel Drudge's power": ("Carbon-Steel Drudge", 1, 2), "Salvager-7's body": ("Salvager-7", 4, 5),
    "Smelter Frame's body": ("Smelter Frame", 6, 7), "Modular Railgun's body": ("Modular Railgun", 2, 3), "Anvil Drone's body": ("Anvil Drone", 2, 3),
    "Sacrificial Plating's body": ("Sacrificial Plating", 3, 4), "BUZZSAW MK-III's body": ("BUZZSAW MK-III", 2, 3),
    "Bunker Cradle's cost": ("Bunker Cradle", 4, 3), "Containment Lining's cost": ("Containment Lining", 3, 2), "Containment Baffle's cost": ("Containment Baffle", 3, 2),
    "Mortar Lieutenant's body": ("Mortar Lieutenant", 7, 8), "Bastion Frame's body": ("Bastion Frame", 9, 10), "Counterweight Walker's cost": ("Counterweight Walker", 6, 5),
    "Repair Subroutine's cost": ("Repair Subroutine", 2, 1), "Sentinel Crane's cost": ("Sentinel Crane", 5, 4),
}
PLAIN = {c: C.card(c) for c in list(C.catalog())}


def level(text):
    """"regular", "hard:tries=30", "quicker", or "@hard": with the table's clock."""
    name, _, rest = text.lstrip('@').partition(':'); lv = getattr(B, name.upper())
    for x in filter(None, rest.split(',')):
        k, v = x.split('='); lv = replace(lv, **{k: v == '1' if isinstance(getattr(lv, k), bool) else type(getattr(lv, k))(float(v))})
    return lv, patience.Patience(name) if text[0] == '@' else None


def play(seed, lists, numbers, first, how):
    how = how or '@hard'
    for c in {NUMBERS[k][0] for k in NUMBERS}:
        C._CARDS[c] = replace(PLAIN[c], **{k.split()[-1]: v for k, v in numbers.items() if NUMBERS[k][0] == c}); J._EXTRA.pop(c, None); J._PIECE.pop(c, None)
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
