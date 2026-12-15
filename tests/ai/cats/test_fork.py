"""A fork of a Cats game shares nothing mutable with it (PLAN §1.3, adapted to a pure core).

The core has no interceptors, so `closure_census` has nothing to walk. What it
guards, that a copy shares nothing it could change with the original, is tested
directly: every mutable object a fork reaches is its own. The test against a
live server session waits for CATS-10, which hands the server's game to the bot.
"""
from __future__ import annotations

import gc
import os
import pickletools
import random
import statistics
import sys
import time
import types

import cloudpickle

from src.ai.cats.port import PORT, CatsGame
from src.ai.core.fork import fork, fork_for_seat, state_digest
from src.engine import cats_core as C
from tests.ai.cats.seeded import game
from tests.time_bounds import assert_fork_is_cheap, fork_cost

MUTABLE = (list, dict, set, bytearray, CatsGame)


def after(i: int, decisions: int) -> CatsGame:
    g, rng = game(i), random.Random(i)
    for _ in range(decisions):
        d = PORT.decision(g)
        assert PORT.apply(g, rng.choice([a for a in PORT.legal(g, d) if a.disabled_reason is None])).ok
    return g


def reachable(root) -> dict[int, object]:
    module_globals = {id(d) for m in list(sys.modules.values()) if (d := getattr(m, "__dict__", None)) is not None}
    seen: dict[int, object] = {}
    todo = [root]
    while todo:
        obj = todo.pop()
        if id(obj) in seen or id(obj) in module_globals or isinstance(obj, (type, types.ModuleType)):
            continue
        seen[id(obj)] = obj
        todo.extend(gc.get_referents(obj))
    return seen


def test_a_fork_after_8_decisions_shares_no_mutable_object_with_the_original():
    for i in range(6):
        g = after(i, 8)
        copy = fork(g)
        assert copy.state == g.state and copy.plays == g.plays and copy.digest == g.digest
        original = {k for k, o in reachable(g).items() if isinstance(o, MUTABLE)}
        copied = {k for k, o in reachable(copy).items() if isinstance(o, MUTABLE)}
        assert len(copied) >= 4  # the holder, its plays list and the two dicts
        assert not original & copied


def test_stepping_a_fork_two_rounds_leaves_the_original():
    g = after(7, 8)
    before = state_digest(g, PORT.facts(g))
    copy, rng = fork(g), random.Random(70)
    start = copy.state.round
    while copy.state.round < start + 2:
        d = PORT.decision(copy)
        assert PORT.apply(copy, rng.choice([a for a in PORT.legal(copy, d) if a.disabled_reason is None])).ok
    assert state_digest(copy, PORT.facts(copy)) != before
    assert state_digest(g, PORT.facts(g)) == before


def pickled_modules(g: CatsGame) -> set[str]:
    """The module of every global a protocol-2 pickle of the game names (protocol 2 writes each as a GLOBAL opcode)."""
    modules = set()
    for op, arg, _ in pickletools.genops(cloudpickle.dumps(g, protocol=2)):
        if op.name == "GLOBAL":
            modules.add(arg.split(" ")[0])
        assert op.name != "STACK_GLOBAL"
    return modules


def test_the_pickle_names_only_the_core_the_cats_bot_package_and_the_standard_library():
    g = after(9, 12)
    modules = pickled_modules(g)
    assert "src.engine.cats_core" in modules and "src.ai.cats.port" in modules
    outside = {m for m in modules if m.split(".")[0] not in sys.stdlib_module_names
               and m != "src.engine.cats_core" and not m.startswith("src.ai.cats.")}
    assert not outside, outside


def test_fork_round_trip_time_at_rounds_2_4_and_8():
    """At round 8, ``assert_fork_is_cheap`` (PLAN §1.3 and §5): no slower than a deep copy of the same game,
    and at most 15 ms of CPU on the reference machine. ``fork_for_seat`` (a fork and a redeal) is recorded."""
    times, worlds = {}, {}
    for target in (2, 4, 8):
        g, rng = game(13), random.Random(13)
        while g.state.round < target or g.state.phase != C.POUNCE:
            d = PORT.decision(g)
            assert PORT.apply(g, rng.choice([a for a in PORT.legal(g, d) if a.disabled_reason is None])).ok
        times[target] = fork_cost(g)
        dealt = []
        for k in range(30):
            start = time.perf_counter()
            fork_for_seat(g, "p1", PORT, random.Random(k))
            dealt.append((time.perf_counter() - start) * 1000)
        worlds[target] = statistics.median(dealt)
    load = os.getloadavg()[0]
    for target, cost in times.items():
        print(f"\ncats round {target}: fork and deep copy CPU ms, fork per deep copy, fork CPU ms on the reference "
              f"machine {tuple(round(x, 3) for x in cost)}; fork_for_seat (fork and redeal) p50 {worlds[target]:.3f} ms "
              f"of 30; load average {load:.1f}")
    assert_fork_is_cheap(times[8])
