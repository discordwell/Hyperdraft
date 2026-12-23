"""What one decision of a bot costs: processor seconds, memory, positions copied. Magic, the draft, Pokemon.

    python measure.py run <game> <hard|mixed> <first> <matches> <out.jsonl> [procs]     each match in its own process
    python measure.py again <game> <in.jsonl> <n> <out.jsonl> [procs]                   the n worst ones, by the table's clock

Run from the folder that holds src/. A row for each match: every decision that took over a second or 50 MB, and the
sums. ``mixed`` is Regular against Hard, seats changing. Memory: the highest resident size during the decision less the
size before it (VmHWM, set back before each). The list of moves is timed apart, as the table asks for it for a bot too.
"""
from __future__ import annotations

import json
import os
import resource
import signal
import sys
import time

sys.path.insert(0, os.getcwd())
LIMIT = 3 << 30
LONGEST = 3000  # seconds for one match, then it is stopped and its last decision reported


def rss() -> tuple[int, int]:
    now = top = 0
    for line in open("/proc/self/status"):
        if line.startswith("VmHWM"):
            top = int(line.split()[1])
        elif line.startswith("VmRSS"):
            now = int(line.split()[1])
    return now, top


def fresh_top() -> None:
    with open("/proc/self/clear_refs", "w") as f:
        f.write("5")


COPIES = [0]


def counting(game: str) -> None:
    def wrap(owner, name):
        old = getattr(owner, name)

        def new(*a, **k):
            COPIES[0] += 1
            return old(*a, **k)
        setattr(owner, name, new)
    if game == "mtg":
        import src.ai.mtg.bot, src.ai.mtg.win, src.ai.mtg.quick  # noqa
        F = sys.modules["src.ai.core.fork"]
        made = F._caster

        def caster(world):
            cast = made(world)

            def counted_cast(*a, **k):
                COPIES[0] += 1
                return cast(*a, **k)
            return counted_cast
        F._caster = caster
    elif game == "draft":
        import src.ai.draft.bot, src.ai.draft.player, src.ai.draft.sure  # noqa
        from src.engine import draft_core as D
        old = D.clone
        for m in list(sys.modules.values()):
            if m is not None and getattr(m, "__name__", "").startswith("src.") and getattr(m, "clone", None) is old:
                wrap(m, "clone")
    else:
        from src.engine.pokemon_core import Game
        wrap(Game, "copied")


def play(game: str, x: str, y: str, seed: int, levels: tuple[str, str], stop_at=None, note=None):
    """Plays a match and yields a row for each decision. With ``stop_at`` that decision is made by the table's clock."""
    from src.ai.core import bench
    from src.ai.core.uncollected import uncollected
    from src.ai.core.seeds import seed_for
    from src.table.patience import Patience, on_the_clock
    from src.engine.faults import raising  # noqa
    reg = bench.load(game)
    seeds = [seed_for(seed, f"{game}:{x}|{y}:{s}", 0) for s in "ab"]
    m = reg.build_match(seed, x, y, *(reg.BOTS[lv](s, d) for lv, s, d in zip(levels, seeds, (x, y))))
    from importlib import import_module
    port = import_module(f"src.ai.{game}.port").PORT
    if game == "mtg":
        port.start(m.game)
    for bot in m.bots.values():
        if game == "draft":
            bot.clock = lambda: 0.0
    turn = {"mtg": lambda g: g.state.turn_number, "draft": lambda g: g.g.turn, "pokemon": lambda g: g.turn}[game]
    seats, k = list(m.bots), 0
    while (d := port.decision(m.game)) is not None and turn(m.game) <= reg.CAPS.turns and k < reg.CAPS.decisions:
        level = levels[seats.index(d.seat)]
        if note:
            note(k, d.kind, level, turn(m.game))
        t = time.process_time()
        listed = len(port.legal(m.game, port.decision(m.game)))
        listing = time.process_time() - t
        if k == stop_at:
            on_the_clock(m.bots[d.seat], Patience(level))
        fresh_top()
        before, _ = rss()
        COPIES[0], t = 0, time.process_time()
        with uncollected():
            a = m.bots[d.seat].decide(m.game, d, port)
        spent = time.process_time() - t
        _, top = rss()
        yield {"k": k, "kind": d.kind, "level": level, "turn": turn(m.game), "cpu": round(spent, 3), "mb": round((top - before) / 1024, 1),
               "copies": COPIES[0], "listing": round(listing, 3), "listed": listed, "move": a.id[:80]}
        if k == stop_at:
            return
        r = port.apply(m.game, a)
        if not r.ok:
            raise RuntimeError(f"refused {a.id}: {r.reason}")
        k += 1


def one(job: dict, out: str) -> None:
    """In a process of its own."""
    resource.setrlimit(resource.RLIMIT_AS, (LIMIT, LIMIT))
    counting(job["game"])
    rows, start, err = [], time.process_time(), None
    here = f"{out}.{os.getpid()}"

    def note(*at):
        with open(here, "w") as f:
            f.write(json.dumps([job, at, time.process_time() - start]))
    try:
        for row in play(job["game"], job["x"], job["y"], job["seed"], tuple(job["levels"]), job.get("at"), note):
            rows.append(row)
    except BaseException as e:  # noqa: BLE001  a MemoryError is the finding
        import traceback
        err = f"{type(e).__name__}: {e} at {at_text(here)} " + traceback.format_exc()[-700:]
    kept = rows[-1:] if "at" in job else [r for r in rows if r["cpu"] > 1 or r["mb"] > 50 or r["listing"] > 0.3]
    by = {}
    for r in rows:
        s = by.setdefault(r["level"], {"n": 0, "cpu": 0.0, "top_cpu": 0, "top_mb": 0, "top_copies": 0, "top_listing": 0})
        s["n"] += 1
        s["cpu"] = round(s["cpu"] + r["cpu"], 2)
        for a, b in (("top_cpu", "cpu"), ("top_mb", "mb"), ("top_copies", "copies"), ("top_listing", "listing")):
            s[a] = max(s[a], r[b])
    with open(out, "a") as f:
        f.write(json.dumps({**job, "turns": rows[-1]["turn"] if rows else 0, "by": by, "err": err, "rows": kept}) + "\n")


def at_text(path: str) -> str:
    try:
        return open(path).read()
    except OSError:
        return "?"


def drive(jobs: list[dict], out: str, procs: int) -> None:
    from src.ai.core import bench
    bench.load(jobs[0]["game"]).pairings()
    if jobs[0]["game"] == "mtg":
        import src.cards  # noqa  once, for all the processes
    running: dict[int, tuple[float, dict]] = {}
    jobs = list(jobs)
    while jobs or running:
        while jobs and len(running) < procs:
            job = jobs.pop(0)
            pid = os.fork()
            if pid == 0:
                try:
                    one(job, out)
                except BaseException:  # noqa: BLE001
                    import traceback
                    traceback.print_exc()
                finally:
                    sys.stderr.flush()
                    os._exit(0)
            running[pid] = (time.time(), job)
        pid, status = os.waitpid(-1, os.WNOHANG)
        if pid:
            _, job = running.pop(pid)
            if status:
                with open(out, "a") as f:
                    f.write(json.dumps({**job, "err": f"died, status {status}, at {at_text(f'{out}.{pid}')}", "rows": [], "by": {}}) + "\n")
            continue
        for p, (since, job) in list(running.items()):
            if time.time() - since > LONGEST:
                os.kill(p, signal.SIGKILL)
                running[p] = (float("inf"), job)
        time.sleep(0.3)


def main() -> None:
    how, game = sys.argv[1:3]
    if how == "run":
        from src.ai.core import bench
        kind, first, n, out = sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
        pairs = bench.load(game).pairings()
        jobs = []
        for i in range(first, first + n):
            x, y = pairs[i % len(pairs)]
            levels = ("hard", "hard") if kind == "hard" else (("regular", "hard"), ("hard", "regular"))[i % 2 ^ (i // len(pairs)) % 2]
            jobs.append({"game": game, "x": x, "y": y, "seed": 7000 + i, "levels": levels})
        drive(jobs, out, int(sys.argv[7]) if len(sys.argv) > 7 else 2)
    else:
        rows = [json.loads(line) for line in open(sys.argv[3])]
        worst = sorted(((r, m) for m in rows for r in m["rows"]), key=lambda p: -(p[0]["cpu"] + p[0]["mb"] / 50))[:int(sys.argv[4])]
        jobs = [{k: m[k] for k in ("game", "x", "y", "seed", "levels")} | {"at": r["k"], "was": r} for r, m in worst]
        drive(jobs, sys.argv[5], int(sys.argv[6]) if len(sys.argv) > 6 else 2)


if __name__ == "__main__":
    main()
