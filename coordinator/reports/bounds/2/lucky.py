"""lucky.py <first> <how many> [seconds to wait]: thin positions of Minecraft in which a card drawn in the turn wins in nearly every deal while nothing that lies
open does: each widening of ``Bot.lines`` then takes no time, until a deal without that card meets a search grown very wide."""
import json, os, random, signal, sys, time
from common import game, limit, measured
reg, core, port = game("minecraft")
from src.ai.minecraft import bot as B
from src.ai.minecraft.port import SEATS, new_game
from src.ai.minecraft.win import seen, winning
from src.cards.minecraft.world import DECKS
C = core


def thin(rng):
    decks = [rng.choice(list(DECKS)), rng.choice(list(DECKS))]
    g = new_game((DECKS[decks[0]], DECKS[decks[1]]), rng.getrandbits(30))
    w = g.world
    w.turn, w.log = rng.randint(8, 40), None
    w.me = w.turn % 2
    w.torch = [rng.random() < 0.5 for _ in range(3)]
    for seat, s in enumerate(w.seats):
        pool = [*s.hand, *s.library]
        rng.shuffle(pool)
        take = lambda ok, n: [pool.pop(k) for k in reversed([k for k, c in enumerate(pool) if ok(w.card(c))][:n])]
        for c in take(lambda c: c.mob, rng.choice((0, 1, 2))):
            lanes = [n for n in range(3) if C.room(w, seat, n)]
            p = C.Piece(c, w.card(c), seat)
            p.fresh, p.lane = False, rng.choice(lanes)
            w.pieces[c] = p
        s.hand = take(lambda c: "raw a card" in c.text, rng.choice((1, 1, 2))) if seat == w.me else take(lambda c: True, rng.choice((0, 3, 6)))
        s.library = tuple(pool[:rng.choice((2, 3, 4, 6))])
        s.mats = [rng.choice((3, 6, 12, 20)) for _ in range(5)]
        s.depth, s.hp, s.oil = [rng.randint(1, 3) for _ in range(3)], rng.randint(1, 6), rng.choice((0, 0, 3, 6))
        s.acted, s.out, s.mined = seat == w.me and rng.random() < 0.7, None, [seat == w.me and rng.random() < 0.7] * 3
    return g, decks


def luck(w, n=10):
    if winning(seen(w, w.me), 6000):
        return 0, 0
    won, began = 0, time.process_time()
    for k in range(n):
        root = w.copy()
        C.deal_hidden(root, w.me, random.Random(k))
        done = B._lines(root, w.me, 12, float)
        won += done[0][2].over == w.me
    return won, (time.process_time() - began) / n


if __name__ == "__main__":
    first, many = int(sys.argv[1]), int(sys.argv[2])
    wait = int(sys.argv[3]) if len(sys.argv) > 3 else 60
    limit()
    for seed in range(first, first + many):
        try:
            g, decks = thin(random.Random(seed))
            won, each = luck(g.world)
        except Exception as e:
            continue
        if won < 6:
            continue
        pid = os.fork()
        if not pid:
            signal.alarm(wait)
            w = g.world
            try:
                _, m = measured(core, lambda: B.Bot(SEATS[w.me], "hard", random.Random(5)).lines(w, 3.0, time.monotonic))
            except MemoryError:
                m = "OUT OF MEMORY (3 GB)"
            print(seed, decks, f"{won}/10 {each * 1000:.0f} ms", m, flush=True)
            os._exit(0)
        _, code = os.waitpid(pid, 0)
        if code:
            print(seed, decks, f"{won}/10 {each * 1000:.0f} ms", f"NOT DONE after {wait} s" if code == signal.SIGALRM else code, flush=True)
