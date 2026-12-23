"""climb.py <seed,seed...> <steps> <out.jsonl>: from full positions of Minecraft, small changes, kept while the lines told to a visiting AI
(``Bot.lines``, for which there are 3 seconds) take longer. Each look in a process of its own. A position is its seed and its changes."""
import json, os, random, sys, time
from common import game, limit, measured
import full
reg, core, port = game("minecraft")
from src.ai.minecraft.bot import Bot
from src.ai.minecraft.port import SEATS
seeds, steps, out = [int(x) for x in sys.argv[1].split(",")], int(sys.argv[2]), sys.argv[3]
limit()


def change(w, r):
    """One small change, from the generator ``r``."""
    s = w.seats[r.randrange(2)]
    k = r.randrange(6)
    if k == 0:
        s.hp = r.randint(2, 20)
    elif k == 1:
        s.oil = r.randint(0, 7)
    elif k == 2:
        s.mats = [r.choice((2, 4, 8, 14, 20)) for _ in range(5)]
    elif k == 3:
        w.torch = [r.random() < 0.5 for _ in range(3)]
    elif k == 4:
        p = r.choice([p for p in w.pieces.values() if p.card.mob] or [None])
        if p is not None:
            p.hp = r.randint(1, 8)
    elif k == 5 and s.library:
        w.turn += 2 * r.randint(0, 4)


def laid(seed, changes):
    g, decks = full.minecraft(random.Random(seed))
    for c in changes:
        change(g.world, random.Random(c))
    return g, decks


def look(seed, changes):
    r, wr = os.pipe()
    pid = os.fork()
    if not pid:
        try:
            g, _ = laid(seed, changes)
            w = g.world
            _, m = measured(core, lambda: Bot(SEATS[w.me], "hard", random.Random(5)).lines(w, 3.0, time.monotonic))
        except MemoryError:
            m = {"cpu": 999, "mb": 3000}
        except Exception as e:
            m = {"cpu": 0, "mb": 0, "e": repr(e)}
        os.write(wr, json.dumps(m).encode())
        os._exit(0)
    os.close(wr)
    with os.fdopen(r) as f:
        m = json.loads(f.read() or '{"cpu": 0, "mb": 0}')
    os.waitpid(pid, 0)
    return m


if __name__ == "__main__":
    for seed in seeds:
        kept, best = [], look(seed, [])
        for n in range(steps):
            changes = kept + [n * 1009 + seed + i for i in range(random.Random(n).choice((1, 1, 2)))]
            m = look(seed, changes)
            if m["cpu"] > best["cpu"]:
                kept, best = changes, m
        with open(out, "a") as f:
            f.write(json.dumps({"seed": seed, "changes": kept, **best}) + "\n")
        print(seed, kept, best, flush=True)
