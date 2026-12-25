import random, sys, itertools
sys.path.insert(0, "~/wt/clean-stone")
from src.ai.yugioh import bot, win
from src.cards.yugioh.core_decks import DECKS
from tests.yugioh_scene import Scene
from tests.table.test_yugioh_bots import turn_of
idle = bot.idle; real = bot.only_its_own; R = random.Random(int(sys.argv[2]) if len(sys.argv) > 2 else 1)
what = sys.argv[1]
if what == "sheep":
    bot.idle = lambda d, m: False if m[0] == "use" else idle(d, m)
    for k in range(400):
        foes = R.sample(["Blade Knight", "Luster Dragon", "Spirit Reaper/def", "Gravekeeper's Spy/def", "Giant Germ", "Kuriboh/set", "Mobius the Frost Monarch", "Sangan"], R.randint(0, 2))
        sheep = ["Sheep Token/def"] * R.randint(1, 3)
        args = dict(mine=["Chaos Sorcerer", *sheep], theirs=foes, life=(R.choice([800, 2000, 5000, 8000]), R.choice([800, 3000, 8000])), hand=R.sample(["Sangan", "Kuriboh", "Pot of Greed", "Mirror Force"], R.randint(0, 2)),
                    deck=DECKS["goat"].main[:25], their_deck=DECKS["monarch"].main[:25], their_backs=R.sample(["Mirror Force", "Book of Moon"], R.randint(0, 2)), plain=False)
        d = turn_of(Scene(**args), 0)
        if sum(m.card.name == "Sheep Token" for m in d.mons(0)) < len(sheep) and d.over is None: print(args, flush=True)
else:
    bot.only_its_own = lambda *a: False
    for k in range(400):
        foes = R.sample(["Blade Knight", "Luster Dragon", "Mystic Tomato", "Gravekeeper's Guard", "Giant Germ", "Mobius the Frost Monarch", "Sangan"], R.randint(1, 3))
        args = dict(theirs=foes, life=(R.choice([800, 1400, 2000, 5000]), R.choice([3000, 7700])), hand=["Heavy Storm"] + R.sample(["Sangan", "Kuriboh", "Pot of Greed", "Nightmare Wheel"], R.randint(0, 2)), backs=R.sample(["Ring of Destruction", "Waboku", "Sakuretsu Armor", "Just Desserts"], R.randint(1, 2)),
                    mine=R.sample(["Sangan/def", "Stealth Bird/set", "Kuriboh/def"], R.randint(0, 1)), plain=False)
        s = Scene(**args)
        d = turn_of(s, 0)
        if d.over is None and "Heavy Storm" in d.grave[0]: print(args, flush=True)
