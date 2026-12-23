"""beam.py <width> <first> <how many>: Minecraft's own turn alone (``bot._lines``) at a width, no clock: seconds and memory, each in a process of its own."""
import os, random, sys, json
from common import game, limit, measured
import full
width, first, n = map(int, sys.argv[1:4])
reg, core, port = game("minecraft")
from src.ai.minecraft import bot
from src.ai.minecraft.port import SEATS
limit()
for seed in range(first, first + n):
    pid = os.fork()
    if not pid:
        try:
            g, decks = full.minecraft(random.Random(seed))
        except Exception:
            os._exit(0)
        w = g.world.copy()
        done, m = measured(core, lambda: bot._lines(w, w.me, width, float))
        print(seed, decks, m, "lines", len(done), "longest", max(len(l) for _, l, _ in done), flush=True)
        os._exit(0)
    os.waitpid(pid, 0)
