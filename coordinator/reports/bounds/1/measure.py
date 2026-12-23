"""measure.py OUT GAME BOTS FIRST COUNT [PROCS]   (in the tree of build.sh)

Plays COUNT matches of GAME, BOTS being "hard:hard" or "regular:hard" (the seats change about), each in a process of its own that may
have 3 GB. Of every decision, made without a clock: its processor seconds, how far the memory in use rose above where it stood, and
the positions copied. The dearest of a match is made again from the same state with the table's clock (which here goes by processor
time, so a busy machine changes nothing). One JSON line a match, and one for every decision made twice.
"""
import importlib, json, os, resource, signal, sys, time, traceback
from types import SimpleNamespace

sys.path.insert(0, os.getcwd())
OUT, GAME, BOTS, FIRST, COUNT = sys.argv[1], sys.argv[2], sys.argv[3].split(":"), int(sys.argv[4]), int(sys.argv[5])
PROCS = int(sys.argv[6]) if len(sys.argv) > 6 else 2
LIMIT, SECONDS = 3 << 30, 400  # what a match may hold, what one decision without a clock may take
TWICE_S, TWICE_MB = 4.0, 60.0  # from here on a decision is made again with the clock
r = importlib.import_module(f"src.ai.{GAME}.registry")
core = importlib.import_module(f"src.engine.{GAME}_core")
from src.ai.core.uncollected import uncollected
from src.engine.faults import raising
from src.table import patience
patience.time = SimpleNamespace(monotonic=time.process_time)
PORT = importlib.import_module(f"src.ai.{GAME}.port").PORT


def said(**what):
    fd = os.open(OUT, os.O_WRONLY | os.O_APPEND | os.O_CREAT, 0o644)
    os.write(fd, (json.dumps(what) + "\n").encode())
    os.close(fd)


def memory(which):
    with open("/proc/self/status") as f:
        return next(int(x.split()[1]) for x in f if x.startswith(which)) / 1024


def measured(do):
    """What ``do`` gives (or the error it dies of), and what it took."""
    open("/proc/self/clear_refs", "w").write("5")
    before, copies, start = memory("VmRSS"), core.COPIES[0], time.process_time()
    try:
        with uncollected():
            got = do()
    except BaseException as e:
        got = e if isinstance(e, MemoryError) else RuntimeError(traceback.format_exc()[-600:])
    took = time.process_time() - start
    return got, {"s": round(took, 2), "mb": round(memory("VmHWM") - before, 1), "copies": core.COPIES[0] - copies, "peak": round(memory("VmHWM"))}


def match(k):
    resource.setrlimit(resource.RLIMIT_AS, (LIMIT, LIMIT))
    pairs = r.pairings()
    a, b = pairs[k % len(pairs)]
    seed, seats = 700_000 + k, BOTS if (k // len(pairs)) % 2 == 0 else BOTS[::-1]
    m = r.build_match(seed, a, b, r.BOTS[seats[0]](seed * 2, a), r.BOTS[seats[1]](seed * 2 + 1, b))
    name, game, port, all_, worst = {"k": k, "decks": [a, b], "bots": seats}, m.game, PORT, [], {"s": TWICE_S, "mb": TWICE_MB}
    turn = {"scp": lambda: game.site.turn, "clankers": lambda: game.state.turn, "depths": lambda: game.sea.turn, "finance": lambda: game.turn}[GAME]
    order = list(m.bots)
    while (d := port.decision(game)) is not None and len(all_) < 1500 and turn() < 130:
        bot, level, n = m.bots[d.seat], seats[order.index(d.seat)], len(all_)
        ask, asked = os.pipe()
        tell, told = os.pipe()
        if not (shadow := os.fork()):  # it stands where the match stands, should the decision be worth making again
            os.close(asked), os.close(tell)
            word = os.read(ask, 1)
            if word == b"n":
                os._exit(0)
            bot.clock = patience.Patience(level)
            _, took = measured(lambda: bot.decide(game, d, port))
            said(again=name, n=n, turn=turn(), seat=d.seat, kind=d.kind, level=level, free=None if word else "killed", clocked=took)
            os._exit(0)
        os.close(ask), os.close(told)
        signal.setitimer(signal.ITIMER_PROF, SECONDS)
        got, took = measured(lambda: bot.decide(game, d, port))
        signal.setitimer(signal.ITIMER_PROF, 0)
        dear = took["s"] > worst["s"] or took["mb"] > worst["mb"] or isinstance(got, Exception)
        if dear:
            said(first=name, n=n, turn=turn(), seat=d.seat, kind=d.kind, level=level, free=took, error=str(got)[:300] if isinstance(got, Exception) else None)
            worst = {"s": max(took["s"], worst["s"]), "mb": max(took["mb"], worst["mb"])}
        os.write(asked, b"y" if dear else b"n")
        os.close(asked), os.close(tell)
        os.waitpid(shadow, 0)
        all_.append((took["s"], took["mb"], took["copies"], level, d.kind, n, turn()))
        if isinstance(got, Exception) or not port.apply(game, got).ok:
            break
    top = [sorted(all_, key=lambda t: -t[i])[:4] for i in range(3)]
    for level in set(seats):
        mine = [t for t in all_ if t[3] == level]
        name[level] = {"n": len(mine), "s": round(sum(t[0] for t in mine), 1), "mean_copies": round(sum(t[2] for t in mine) / max(1, len(mine)))}
    over = port.outcome(game)
    said(match=name, decisions=len(all_), turns=turn(), over=over.cause if over else None, by_s=top[0], by_mb=top[1], by_copies=top[2])


def procs():
    """How many at once: PROCS, or what ./procs says now, so that a probe finds room beside a long run."""
    try:
        return int(open("/tmp/bounds-1/procs").read())
    except (OSError, ValueError):
        return PROCS


if __name__ == "__main__":
    os.nice(5)
    going, k = {}, FIRST
    while k < FIRST + COUNT or going:
        while k < FIRST + COUNT and len(going) < (procs() if going else 1):
            if not (pid := os.fork()):
                try:
                    with raising():
                        match(k)
                except BaseException:
                    said(broke=k, why=traceback.format_exc()[-800:])
                os._exit(0)
            going[pid], k = k, k + 1
        pid, status = os.wait()
        if pid in going:
            if status:
                said(died=going[pid], status=status)
            del going[pid]
