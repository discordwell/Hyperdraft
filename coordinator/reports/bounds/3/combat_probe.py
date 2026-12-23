"""The fullest combats: distinct creatures on both sides, walkers on both. python combat_probe.py <mine> <theirs> <walkers> <seeds> [work]"""
import os, random, sys, time
sys.path.insert(0, os.getcwd())
from src.ai.mtg import combat as C
from src.ai.mtg.worth import SCORE as S
from src.ai.mtg.combat import KEYWORDS, Snapshot, Unit

def unit(rng, uid, seat, attacker, keys=0.2):
    t = rng.randint(1, 7)
    kw = {k for k in sorted(KEYWORDS - {"cant_be_blocked"}) if rng.random() < keys}
    p = rng.randint(1, 7)
    return Unit(uid, seat, p, t, 0, frozenset(kw), can_attack=attacker, can_block=True, value=rng.random() * 6 + p + t, attacks_next_turn=True)

def snap(seed, a, d, w, life=20):
    rng = random.Random(seed)
    units = [unit(rng, f"a{i}", "A", True) for i in range(a)] + [unit(rng, f"d{i}", "D", False) for i in range(d)]
    walkers = tuple((f"pw{s}{i}", s, rng.randint(2, 6)) for s in "DA" for i in range(w))
    return Snapshot("A", "D", tuple(units), (("A", life), ("D", life)), walkers)

if __name__ == "__main__":
    a, d, w, n = map(int, sys.argv[1:5])
    calls = [0]
    real = C._fight
    for what in ("attack", "blocks", "margin", "crack"):
        times = []
        for seed in range(n):
            s = snap(seed, a, d, w)
            real.cache_clear()
            t = time.process_time()
            if what == "attack":
                C.plan_attack(s, S)
            elif what == "blocks":
                C.plan_blocks(s, tuple((u.id, "D") for u in s.units if u.seat == "A"), S)
            elif what == "margin":
                C._margin(s, S, C._Work())
            else:
                C._crack_back(s, S, None, C.WIN, None)
            times.append(round(time.process_time() - t, 2))
            print(what, a, d, w, seed, times[-1], flush=True)
