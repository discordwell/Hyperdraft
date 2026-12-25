import random, sys
sys.path.insert(0, "~/wt/clean-stone")
from src.ai.yugioh import bot, win
from src.engine import yugioh_core as Y
from tests.yugioh_scene import Scene
from tests.table.test_yugioh_bots import turn_of
real = bot.only_its_own; idle = bot.idle
def both(name, make, bad, minds=(bot.HARD, bot.REGULAR), n=8):
    for mind in minds:
        out = []
        for fault in (False, True):
            if name == "own": bot.only_its_own = (lambda *a: False) if fault else real
            if name == "sheep": bot.idle = (lambda d, m: False if m[0] == "use" else idle(d, m)) if fault else idle
            out.append(sum(bad(turn_of(make(), k, mind)) for k in range(n)))
        bot.only_its_own, bot.idle = real, idle
        print(name, "hard" if mind is bot.HARD else "regular", "bad without/with fault", out, flush=True)
lost = lambda c: (lambda d: d.side(c) != 0)
for more in (dict(hand=["Heavy Storm", "Ring of Destruction"]), dict(hand=["Heavy Storm"], backs=["Ring of Destruction"]), dict(hand=["Heavy Storm", "Ring of Destruction", "Kuriboh"]), dict(hand=["Heavy Storm"], backs=["Waboku"], life=(8000, 8000)), dict(hand=["Heavy Storm"], backs=["Waboku", "Trade-In"], life=(600, 8000), theirs=["Mystic Tomato", "Gravekeeper's Guard", "Luster Dragon"])):
    keep = "Ring of Destruction" if "Ring of Destruction" in str(more) else "Waboku"
    print(more); both("own", lambda: Scene(**{"theirs": ["Mystic Tomato", "Gravekeeper's Guard"], "life": (1400, 7700), "plain": False, **more}), lost(keep))
for more in (dict(theirs=["Luster Dragon"]), dict(theirs=[]), dict(theirs=["Blue-Eyes White Dragon"], life=(2000, 8000)), dict(theirs=["Spirit Reaper/def"])):
    print(more); both("sheep", lambda: Scene(**{"mine": ["Chaos Sorcerer", "Sheep Token/def"], **more}), lambda d: d.side("Sheep Token") != 0, minds=(bot.HARD,))
