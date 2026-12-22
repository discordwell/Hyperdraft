"""How good is this bot, and how even are these decks? Plays for about a minute on several cores and prints it.

    python scripts/yardstick.py hearthstone                  Hard on both seats, over the served decks: which deck wins
    python scripts/yardstick.py hearthstone hard regular     how often Hard beats Regular, same deals, seats swapped
    python scripts/yardstick.py finance hard hard:nodes=200,worlds=1     the same bot with other settings
    python scripts/yardstick.py scp hard my_bot.py:make      a bot of your own: ``make(seed, deck)`` returns seat -> bot
    python scripts/yardstick.py scp hard --decks "Containment,Black Lodge Cell"      only these decks
    python scripts/yardstick.py finance hard --seconds 300   five times as sure

A bot is a label of the game's ladder registry (``src/ai/<game>/registry.py``), with any of its settings (its budget,
level or weights) changed after a colon. Every match comes from ``--seed``, so the same line plays the same matches again.

"72 in 100, give or take 9" is a 95% margin. A deck table made in a minute is rough: read the margins, and give a
close pairing more time before you change a card for it.
"""
from __future__ import annotations

import argparse
import contextlib
import dataclasses
import gc
import importlib.util
import io
import json
import math
import multiprocessing as mp
import os
import random
import shlex
import signal
import subprocess
import sys
import time
import traceback
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any, Iterator, Optional, Sequence

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

with contextlib.redirect_stdout(io.StringIO()):  # the card sets say how many they are
    from src.ai.core import bench
    from src.ai.core.seeds import seed_for

GRACE = 0.35  # of the time given: how long a match under way when it ends may still take


# ---------------------------------------------------------------- the bots
def _value(text: str) -> Any:
    for read in (json.loads, float):
        try:
            return read(text)
        except ValueError:
            pass
    return text


def _fields(held: Any) -> Sequence[str]:
    """The names in a bot's settings: a dataclass, a NamedTuple or a plain dict."""
    if dataclasses.is_dataclass(held) and not isinstance(held, type):
        return [f.name for f in dataclasses.fields(held)]
    if isinstance(held, dict):
        return [name for name in held if isinstance(name, str)]
    return getattr(held, "_fields", ())


def _with(held: Any, name: str, value: Any) -> Any:
    """The same settings with one changed; another bot may hold the old ones."""
    if isinstance(held, dict):
        return {**held, name: value}
    return held._replace(**{name: value}) if isinstance(held, tuple) else dataclasses.replace(held, **{name: value})


PARTS = ("planner", "mind", "thinker", "player")  # where a bot at the table keeps the one that thinks


class Tuned:
    """A bot with some of its settings changed: whatever it, its planner, mind, thinker or player keeps in a
    dataclass, a NamedTuple or a dict (a budget, a level, weights). A planner made at the first decision is changed after it."""

    def __init__(self, bot: Any, changes: dict[str, Any]):
        self.bot, self.changes, self.done = bot, changes, False

    def __getattr__(self, name: str) -> Any:
        return getattr(self.bot, name)

    def _set(self) -> None:
        if getattr(self.bot, "planner", self) is None:
            return
        parts = [self.bot, *(part for name in PARTS if (part := getattr(self.bot, name, None)))]
        for name, value in self.changes.items():
            found = False
            for part in parts:
                for slot, held in list(getattr(part, "__dict__", {}).items()):
                    if name in _fields(held) and not _fields(part):
                        setattr(part, slot, _with(held, name, value))
                        found = True
            if not found and name in getattr(parts[-1], "__dict__", {}):
                setattr(parts[-1], name, value)
                found = True
            if not found:
                has = sorted({f for part in parts for held in getattr(part, "__dict__", {}).values() for f in _fields(held)})
                raise SystemExit(f"this bot has no setting {name!r}; it has {', '.join(has)}")
        self.done = True

    def decide(self, game: Any, decision: Any, port: Any) -> Any:
        if not self.done:
            self._set()
        return self.bot.decide(game, decision, port)


def maker(registry: Any, spec: str) -> bench.Factory:
    """The registry's factory for ``spec`` (the module docstring says what one may be)."""
    if ".py:" in spec:
        path, name = spec.rsplit(":", 1)
        loaded = importlib.util.spec_from_file_location(Path(path).stem, path)
        module = importlib.util.module_from_spec(loaded)
        loaded.loader.exec_module(module)
        return getattr(module, name)
    label, _, rest = spec.partition(":")
    if label not in registry.BOTS:
        raise SystemExit(f"{registry.GAME} has no bot {label!r}; it has {', '.join(sorted(registry.BOTS))}")
    make = registry.BOTS[label]
    if not rest:
        return make
    changes = {k: _value(v) for k, v in (pair.split("=", 1) for pair in rest.split(","))}

    def tuned(seed: int, deck: str) -> Any:
        made = make(seed, deck)
        return (lambda seat: Tuned(made(seat), changes)) if callable(made) and not hasattr(made, "decide") \
            else Tuned(made, changes)
    return tuned


# ---------------------------------------------------------------- playing
class Watch:
    """The meter a registry's ``play`` takes: CPU ms of each decision here, whose turn it was, and who began."""

    def __init__(self) -> None:
        self.calls: list[tuple[int, Optional[str], Optional[int], float]] = []

    @contextlib.contextmanager
    def call(self, seat: int, kind: Optional[str] = None, turn: Optional[int] = None) -> Iterator[None]:
        start = time.thread_time()
        try:
            yield
        finally:
            self.calls.append((seat, kind, turn, (time.thread_time() - start) * 1000))

    @property
    def first(self) -> Optional[int]:
        return next((seat for seat, kind, _, _ in self.calls if kind in (None, "main")), None)


def play_one(registry: Any, job: dict[str, Any], bots: Sequence[bench.Factory], run_seed: int) -> dict[str, Any]:
    """One match of ``job``: its pairing (seat 0's deck first), the deal's index, and which bot sits where."""
    x, y = job["pairing"]
    matchup = f"{registry.GAME}:{x}|{y}"
    record = {**job, "winner": None, "cause": None, "turns": None, "error": None}
    watch = Watch()
    try:
        made = [bots[slot](seed_for(run_seed, f"{matchup}:{'ab'[slot]}{job.get('half', seat)}", job["index"]), deck)
                for seat, (slot, deck) in enumerate(zip(job["slots"], (x, y)))]
        match = registry.build_match(seed_for(run_seed, matchup, job["index"]), x, y, *made)
        played = registry.play(match, registry.CAPS, watch)
        record.update(winner=played.winner, cause=played.cause, turns=played.turns, casts=registry.casts(match))
    except Exception:
        record["error"] = traceback.format_exc()
    record.update(first=watch.first, ms=[[round(ms, 2) for s, _, _, ms in watch.calls if s == seat] for seat in (0, 1)],
                  turn_ms=[_turns(watch, seat) for seat in (0, 1)])
    return record


def _turns(watch: Watch, seat: int) -> list[float]:
    whole: dict[Any, float] = defaultdict(float)
    for s, kind, turn, ms in watch.calls:
        if s == seat and kind == "main":
            whole[turn] += ms
    return [round(v, 2) for v in whole.values()]


def jobs(registry: Any, same: bool, decks: Optional[set[str]], run_seed: int) -> Iterator[dict[str, Any]]:
    """Without end. Two bots: each deal twice, the seats swapped. One bot: every pairing once, then every one again;
    a deck against itself says nothing. Either way the order is shuffled, so that whatever is reached is a fair part."""
    pairings = [tuple(p) for p in registry.pairings()]
    if decks is not None:
        known = {d for p in pairings for d in p}
        if decks - known:
            raise SystemExit(f"no deck {', '.join(sorted(decks - known))}; there are: {', '.join(sorted(known))}")
        pairings = [p for p in pairings if set(p) <= decks] or [p for p in pairings if set(p) & decks]
    if same:
        pairings = [p for p in pairings if p[0] != p[1]] or pairings
    order, index = random.Random(seed_for(run_seed, "order", 0)), 0
    while True:
        round_ = pairings[:]
        order.shuffle(round_)
        for pairing in round_:
            if same:
                yield {"pairing": pairing, "index": index, "slots": (0, 1)}
            else:
                for half in (0, 1):
                    yield {"pairing": pairing, "index": index, "slots": (half, 1 - half), "half": 0}
        index += 1


def _worker(registry: Any, bots: Sequence[bench.Factory], args: argparse.Namespace, same: bool, turn: Any, begun: Any,
            out: Any) -> None:
    gate = None
    if args.gate:  # a command that waits for room on a shared machine, prints a line, and holds it till we are done
        gate = subprocess.Popen([*shlex.split(args.gate), "sh", "-c", "echo go; cat > /dev/null"],
                                stdin=subprocess.PIPE, stdout=subprocess.PIPE)
        signal.signal(signal.SIGTERM, lambda *_: (gate.terminate(), os._exit(1)))  # give up the place in the queue
        gate.stdout.readline()
    with begun.get_lock():
        begun.value = begun.value or time.time()
    decks = set(args.decks.split(",")) if args.decks else None
    mine = enumerate(jobs(registry, same, decks, args.seed))
    if sys.implementation.name == "cpython":  # the copies a bot throws away are cleared between matches, not during one
        gc.disable()
    while time.time() < begun.value + args.seconds:
        with turn.get_lock():
            n = turn.value
            turn.value += 1
        if args.games and n >= args.games:
            break
        job = next(job for k, job in mine if k == n)
        out.put(play_one(registry, {**job, "n": n}, bots, args.seed))
        gc.collect()
    out.put(None)
    if gate is not None:
        gate.stdin.close()
        gate.wait()


def measure(registry: Any, specs: tuple[str, str], args: argparse.Namespace) -> tuple[list[dict[str, Any]], int, float]:
    """The matches played, how many were left unfinished, and the seconds it took."""
    bots, same = [maker(registry, s) for s in specs], specs[0] == specs[1]
    with contextlib.redirect_stdout(io.StringIO()):
        for deck in {d for p in registry.pairings() for d in p}:  # load the cards once, before the workers part
            registry.deck_list(deck)
    ctx = mp.get_context("fork")
    turn, begun, out = ctx.Value("i", 0), ctx.Value("d", 0.0), ctx.Queue()
    workers = [ctx.Process(target=_worker, args=(registry, bots, args, same, turn, begun, out), daemon=False)
               for _ in range(args.cores)]
    for w in workers:
        w.start()
    records, finished = [], 0
    while finished < len(workers):
        try:
            got = out.get(timeout=0.5)
        except Exception:  # empty
            late = begun.value and time.time() > begun.value + args.seconds * (1 + GRACE) + 2
            if late or not any(w.is_alive() for w in workers):
                break
            continue
        if got is None:
            finished += 1
        else:
            records.append(got)
    took = time.time() - (begun.value or time.time())
    for w in workers:
        if w.is_alive():
            w.terminate()
    for w in workers:
        w.join()
    started = min(turn.value, args.games or turn.value)
    return sorted(records, key=lambda r: r["n"]), started - len(records), took


# ---------------------------------------------------------------- counting
def margin(scores: Sequence[float]) -> float:
    """Half of a 95% interval for the mean of ``scores``, pulled in from all-won and all-lost by two matches."""
    n = len(scores) + 4
    mean = (sum(scores) + 2) / n
    spread = (sum((s - mean) ** 2 for s in scores) + 2 * mean ** 2 + 2 * (1 - mean) ** 2) / n
    return 1.96 * math.sqrt(spread / n)


def share(scores: Sequence[float]) -> str:
    return f"{100 * sum(scores) / len(scores):.0f} in 100, give or take {100 * margin(scores):.0f}" if scores else "none"


def points(record: dict[str, Any], seat: int) -> float:
    return 0.5 if record["winner"] is None else float(record["winner"] == seat)


def percentiles(values: Sequence[float]) -> str:
    v = sorted(values)
    return " / ".join(f"{x:.0f}" for x in (bench.percentile(v, 50), bench.percentile(v, 95), v[-1])) if v else "-"


def report(registry: Any, specs: tuple[str, str], records: list[dict[str, Any]], unfinished: int, took: float,
           cores: int) -> dict[str, Any]:
    same = specs[0] == specs[1]
    good = [r for r in records if not r["error"]]
    summary: dict[str, Any] = {"game": registry.GAME, "bots": specs, "matches": len(good)}
    print(f"{registry.GAME}: {specs[0]} against {'itself' if same else specs[1]}. {len(good)} matches in {took:.0f} s "
          f"on {cores} cores" + (f"; {unfinished} not finished in time and left out" if unfinished else ""))
    if not good:
        for r in records[:1]:
            print(r["error"])
        return summary

    if not same:
        halves: dict[tuple, list[float]] = defaultdict(list)
        for r in good:
            halves[r["pairing"], r["index"]].append(points(r, r["slots"].index(0)))
        pairs = {k: sum(v) / 2 for k, v in halves.items() if len(v) == 2}
        summary.update(share=sum(pairs.values()) / len(pairs) if pairs else None, pairs=len(pairs),
                       margin=margin(list(pairs.values())))
        print(f"\n  {specs[0]} beats {specs[1]} {share(list(pairs.values()))}  ({len(pairs)} deals, each played from both seats)")
        by_deck: dict[str, list[float]] = defaultdict(list)
        for r in good:
            seat = r["slots"].index(0)
            by_deck[r["pairing"][seat]].append(points(r, seat))
        print(f"\n  {specs[0]} wins with")
        for deck, got in sorted(by_deck.items(), key=lambda kv: -sum(kv[1]) / len(kv[1])):
            print(f"    {deck:32} {share(got)}  ({len(got)})")
    else:
        _decks(good, summary)

    seats = [points(r, r["first"]) for r in good if r["first"] is not None and r["pairing"][0] != r["pairing"][1]]
    turns = sorted(r["turns"] for r in good if r["turns"] is not None)
    causes = Counter(r["cause"] for r in good)
    print(f"\n  who begins wins {share(seats)}")
    print(f"  turns: {percentiles(turns)} (half are done by the first number, 95 in 100 by the second; the longest)")
    print("  how they end: " + ", ".join(f"{cause} {n}" for cause, n in causes.most_common(8)))
    summary.update(first=sum(seats) / len(seats) if seats else None, turns=bench.percentile(turns, 50), causes=dict(causes))

    _unplayed(registry, good, summary)

    print("\n  time to think here, ms: median / 95 in 100 / worst")
    for slot, spec in enumerate(specs[:1] if same else specs):
        moves = [ms for r in good for seat in (0, 1) if same or r["slots"][seat] == slot for ms in r["ms"][seat]]
        whole = [ms for r in good for seat in (0, 1) if same or r["slots"][seat] == slot for ms in r["turn_ms"][seat]]
        print(f"    {spec:32} a move {percentiles(moves)}    a whole turn {percentiles(whole)}")
        summary.setdefault("ms", {})[spec] = [bench.percentile(sorted(moves), 50), bench.percentile(sorted(moves), 95)]

    broken = [r for r in records if r["error"]]
    if broken:
        print(f"\n  {len(broken)} matches broke. The first, {broken[0]['pairing']} deal {broken[0]['index']}:\n{broken[0]['error']}")
    summary["broken"] = len(broken)
    return summary


def _decks(good: list[dict[str, Any]], summary: dict[str, Any]) -> None:
    """Each deck's share over everything it met, and the table of pairings, both seatings together."""
    met: dict[tuple[str, str], list[float]] = defaultdict(list)
    for r in good:
        for seat in (0, 1):
            met[r["pairing"][seat], r["pairing"][1 - seat]].append(points(r, seat))
    decks = list(dict.fromkeys(d for r in good for d in r["pairing"]))
    whole = {d: [s for (a, b), got in met.items() if a == d and b != d for s in got] for d in decks}
    decks.sort(key=lambda d: -(sum(whole[d]) / len(whole[d]) if whole[d] else 0))
    print("\n  each deck over all it met")
    for d in decks:
        print(f"    {d:32} {share(whole[d])}  ({len(whole[d])})")
    summary["decks"] = {d: sum(v) / len(v) for d, v in whole.items() if v}
    cols = [c for c in decks if any((r, c) in met for r in decks)]
    print("\n  wins in 100 of the deck on the left against the deck above (matches)")
    print(" " * 28 + "".join(f"{c[:9]:>11}" for c in cols))
    for r in decks:
        cells = "".join(f"{f'{100 * sum(g) / len(g):.0f} ({len(g)})' if r != c and (g := met.get((r, c))) else '.':>11}"
                        for c in cols)
        print(f"  {r[:25]:26}{cells}")
    summary["pairings"] = {f"{a} | {b}": [sum(g) / len(g), len(g)] for (a, b), g in met.items() if a < b}
    far = sorted(((sum(g) / len(g), a, b, g) for (a, b), g in met.items() if a != b and sum(g) / len(g) - margin(g) > 0.6),
                 reverse=True)
    if far:
        print("\n  surely worse than 60 to 40: " + "; ".join(f"{a} over {b} {share(g)}" for _, a, b, g in far[:10]))


def _unplayed(registry: Any, good: list[dict[str, Any]], summary: dict[str, Any]) -> None:
    played: dict[str, Counter] = defaultdict(Counter)
    matches: Counter = Counter()
    for r in good:
        for seat in (0, 1):
            played[r["pairing"][seat]].update(r["casts"][seat])
            matches[r["pairing"][seat]] += 1
    print("\n  cards never played")
    summary["never_played"] = {}
    for deck, n in matches.items():
        never = sorted(set(registry.deck_list(deck)) - set(played[deck]))
        summary["never_played"][deck] = never
        if never:
            print(f"    {deck} ({n} matches): {', '.join(never)}")
    if not any(summary["never_played"].values()):
        print("    none")


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("game")
    parser.add_argument("a", nargs="?", default="hard", help="the bot measured (hard)")
    parser.add_argument("b", nargs="?", help="the bot it meets; left out, it meets itself and the decks are measured")
    parser.add_argument("--seconds", type=float, default=60, help="how long to play (60)")
    parser.add_argument("--games", type=int, default=0, help="stop after this many matches")
    parser.add_argument("--cores", type=int, default=max(1, (os.cpu_count() or 2) // 2))
    parser.add_argument("--decks", help="only pairings of these decks, by comma; one deck: only its pairings")
    parser.add_argument("--seed", type=int, default=1)
    parser.add_argument("--gate", help="a command that runs another when a shared machine has room for it")
    parser.add_argument("--json", help="write every match here")
    args = parser.parse_args(argv)
    specs = (args.a, args.b or args.a)
    with contextlib.redirect_stdout(io.StringIO()):
        registry = bench.load(args.game)
    records, unfinished, took = measure(registry, specs, args)
    summary = report(registry, specs, records, unfinished, took, args.cores)
    if args.json:
        Path(args.json).write_text(json.dumps({"summary": summary, "matches": records}))
    return 1 if summary.get("broken") else 0


if __name__ == "__main__":
    sys.exit(main())
