"""lucky2.py <seed,seed...> <how many throws> <seconds to wait>: positions of lucky.py again, with other throws of the bot's own dice; each in a process of its own."""
import os, random, signal, sys, time
from lucky import B, SEATS, core, limit, measured, thin
limit()
wait = int(sys.argv[3])
for seed in map(int, sys.argv[1].split(",")):
    g, decks = thin(random.Random(seed))
    w = g.world
    for dice in range(int(sys.argv[2])):
        pid = os.fork()
        if not pid:
            signal.alarm(wait)
            try:
                got, m = measured(core, lambda: B.Bot(SEATS[w.me], "hard", random.Random(dice)).lines(w, 3.0, time.monotonic))
                m["lines"] = len(got)
            except MemoryError:
                m = "OUT OF MEMORY (3 GB)"
            print(seed, dice, decks, m, flush=True)
            os._exit(0)
        _, code = os.waitpid(pid, 0)
        if code:
            print(seed, dice, decks, f"NOT DONE after {wait} s" if code == signal.SIGALRM else code, flush=True)
