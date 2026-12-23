import sys, random
sys.path[:0] = ["~/wt/bounds-2", "/tmp/bounds-2/oldbot"]
import oldbot
from src.ai.minecraft import bot
from src.engine import minecraft_core as C
from src.ai.minecraft.win import seen, winning
from tests.table.test_minecraft_play import position, ME, FOE
real = C.World.copy
def make(quick, other):
    w = position(("horrors", "builder"), 20, dict(hp=20, mats=[9]*5, depth=[1,1,1], hand=["Fog Roll"]), dict(hp=1, mats=[0]*5, depth=[1,1,1], hand=[]), [], (False,)*3)
    s = w.seats[ME]; s.acted = True; s.mined = [True]*3
    names = dict(w.names); lib = []
    for i, n in enumerate([*["Cave Dweller"]*quick, *[other]*(1 if other else 0)]):
        names[f"q{i}"] = n; lib.append(f"q{i}")
    w.names = names; s.library = tuple(lib)
    return w
class Dice(random.Random):
    n = 0
    def getrandbits(self, k):
        Dice.n += 1
        if Dice.n > 10**6: raise RuntimeError("dice")
        return super().getrandbits(k)
def run(B, w, dice, most=60000):
    count = [0]
    def copy(self):
        count[0] += 1
        if count[0] > most: raise RuntimeError("copies")
        return real(self)
    C.World.copy = copy; Dice.n = 0
    try:
        got = B.Bot("A" if False else B.SEATS[ME], "hard", Dice(dice)).lines(w, 3.0, lambda: count[0] / 1000)
        return count[0], Dice.n, len(got)
    except (RuntimeError, MemoryError) as e:
        return repr(e), count[0], Dice.n
    finally:
        C.World.copy = real
for quick, other in ((9, "Zombie"), (4, "Zombie"), (9, "Herobrine"), (9, None)):
    w = make(quick, other)
    print(quick, other, "winning:", winning(seen(w, ME), 6000))
    for dice in range(6):
        print("   ", dice, "old", run(oldbot, w, dice), "new", run(bot, w, dice), flush=True)
