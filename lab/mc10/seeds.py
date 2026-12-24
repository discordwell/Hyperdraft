"""seeds.py <from> <to>: deals in which Minecraft's lesson holds on both levels, one line each with how it goes."""
import sys, os
sys.path.insert(0, os.getcwd())
from concurrent.futures import ProcessPoolExecutor
from tests.table.lesson_play import play
def one(seed):
    out = []
    for level in ("regular", "hard"):
        said = []
        why = play("minecraft", level, seed, said.append)
        if why is not None: return seed, None
        out.append(said)
    return seed, out
if __name__ == "__main__":
    a, b = map(int, sys.argv[1:3])
    with ProcessPoolExecutor(6) as pool:
        for seed, out in pool.map(one, range(a, b)):
            if out:
                late = [sum("(5) Do anything" in s for s in o) for o in out]; torch = [any("Torch is made" in s for s in o) for o in out]; turns = [sum("you: End turn" in s for s in o) for o in out]; laid = [[s.split("you: ")[1] for s in o if "you: Play" in s] for o in out]
                print(seed, "turns", turns, "later5", late, "nowood", torch, laid, flush=True)
