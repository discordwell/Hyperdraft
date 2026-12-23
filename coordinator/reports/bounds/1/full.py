"""full.py OUT GAME FIRST COUNT [WHAT,...]   (in the tree of build.sh)   The fullest positions of GAME (``positions.py``): one decision of each,
every one in a process of its own that may have 3 GB. WHAT: free (Hard without a clock), hard, regular (with the table's clock, by processor
time), guest (what a visiting AI's ``think`` of ten seconds takes)."""
import importlib, json, os, resource, signal, sys, time, traceback

time.monotonic = time.process_time
sys.path[:0] = [os.getcwd(), os.path.dirname(os.path.abspath(__file__))]
import positions
from src.ai.core.uncollected import uncollected
from src.engine.faults import raising
from src.table import patience, thinking
from src.table.game import table_game

OUT, GAME, FIRST, COUNT = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
WHAT = (sys.argv[5] if len(sys.argv) > 5 else "free,hard,regular,guest").split(",")
r = importlib.import_module(f"src.ai.{GAME}.registry")
core = importlib.import_module(f"src.engine.{GAME}_core")
PORT = importlib.import_module(f"src.ai.{GAME}.port").PORT


def memory(which):
    with open("/proc/self/status") as f:
        return next(int(x.split()[1]) for x in f if x.startswith(which)) / 1024


def one(k, what):
    game, seat, deck = positions.full(GAME, k)
    d = PORT.decision(game)
    assert d is not None and d.seat == seat, d
    level = "hard" if what in ("free", "guest") else what
    made = r.BOTS[level](k, deck)
    bot = made(seat) if callable(made) else made
    moves = len(PORT.legal(game, d))
    if what in ("hard", "regular"):
        bot.clock = patience.Patience(level)
    do = (lambda: thinking.best(table_game(GAME), game, seat, deck, 10.0, k)) if what == "guest" else lambda: bot.decide(game, d, PORT)
    open("/proc/self/clear_refs", "w").write("5")
    before, copies, start, error = memory("VmRSS"), core.COPIES[0], time.process_time(), None
    try:
        with uncollected():
            do()
    except BaseException as e:
        error = "MemoryError" if isinstance(e, MemoryError) else traceback.format_exc()[-400:]
    return {"k": k, "what": what, "s": round(time.process_time() - start, 2), "mb": round(memory("VmHWM") - before, 1), "copies": core.COPIES[0] - copies,
            "moves": moves, "deck": deck, "error": error}


for k in range(FIRST, FIRST + COUNT):
    for what in WHAT:
        if not (pid := os.fork()):
            resource.setrlimit(resource.RLIMIT_AS, (3 << 30, 3 << 30))
            signal.setitimer(signal.ITIMER_PROF, 300)
            try:
                with raising():
                    got = one(k, what)
            except BaseException:
                got = {"k": k, "what": what, "broke": traceback.format_exc()[-500:]}
            with open(OUT, "a") as f:
                f.write(json.dumps(got) + "\n")
            os._exit(0)
        _, status = os.waitpid(pid, 0)
        if status:
            with open(OUT, "a") as f:
                f.write(json.dumps({"k": k, "what": what, "killed": status}) + "\n")
