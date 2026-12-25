"""Positions where the search finds a win this turn and the look ahead alone does not play it."""
import random, sys
sys.path.insert(0, "~/wt/clean-stone")
from dataclasses import replace
from src.ai.yugioh import bot, win
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from tests.yugioh_scene import Scene
from tests.table.test_yugioh_bots import turn_of
R = random.Random(int(sys.argv[1])); names = list(DECKS); found = 0
blind = replace(bot.HARD, sees=0)
for k in range(10**6):
    a, b = R.choice(names), R.choice(names)
    mons = lambda deck, n: [c for c in R.sample(DECKS[deck].main, len(DECKS[deck].main)) if Y.CARDS[c].kind == "monster"][:n]
    mine, theirs = mons(a, R.randint(1, 3)), [m + R.choice(["", "/def", "/set"]) for m in mons(b, R.randint(0, 3))]
    hand = R.sample(DECKS[a].main, R.randint(1, 4))
    args = dict(mine=mine, theirs=theirs, hand=hand, life=(R.choice([2000, 4000, 8000]), R.choice([1000, 1900, 2500, 3500, 5000])), deck=DECKS[a].main[:25], their_deck=DECKS[b].main[:25])
    try: s = Scene(**args)
    except Exception: continue
    if s.d.ask is None or s.d.ask.kind != "main": continue
    line, n = win.winning(s.d, 2000)
    if line is None or len(line) < 3: continue
    if [turn_of(s, i, blind).over for i in range(3)].count((0, "life")) <= 1 and turn_of(s, 0).over == (0, "life"):
        print(len(line), args, line, flush=True); found += 1
        if found >= 3: break
