import sys; sys.path.insert(0, "~/wt/clean-stone")
from dataclasses import replace
from src.ai.yugioh import bot
from src.cards.yugioh.core_decks import DECKS
from tests.yugioh_scene import Scene
from tests.table.test_yugioh_bots import turn_of
import time
blind = replace(bot.HARD, sees=0)
B, G = DECKS["burn"].main, DECKS["goat"].main
for args in (dict(mine=["Cannon Soldier"], theirs=["Cannon Soldier", "Magician of Faith/def", "Dekoichi the Battlechanted Locomotive/def"], hand=["Giant Germ"], life=(8000, 1900), deck=B[:25], their_deck=G[:25]),
             dict(mine=["Cannon Soldier"], theirs=["Cannon Soldier", "Magician of Faith/def"], hand=["Giant Germ"], life=(8000, 1900), deck=["Giant Germ"] * 2 + ["Luster Dragon"] * 6),
             dict(mine=["Solar Flare Dragon"], hand=["Des Koala", "Dimension Wall", "Marshmallon"], life=(4000, 2500), deck=B[:25], their_deck=B[:25])):
    s = Scene(**args); t = time.time()
    print([turn_of(s, n).over for n in range(3)], round(time.time() - t, 2), [turn_of(s, n, blind).over for n in range(8)], flush=True)
