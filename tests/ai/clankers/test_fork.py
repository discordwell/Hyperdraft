"""A fork of a Clankers game shares nothing mutable with it (PLAN §1.3, for a pure core, as CATS-6's).

The core has no interceptors, so `closure_census` has nothing to walk. What it
guards, that a copy shares nothing it could change with the original, is tested
directly: every mutable object a fork reaches is its own. The test against a
live server session waits for CLK-7, which puts the server on the core.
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

from src.ai.clankers.port import PORT, ClankersGame
from src.ai.core.fork import fork, fork_for_seat, state_digest
from src.engine import clankers_core as core
from tests.ai.clankers.seeded import at_main, game, no_attacks, until
from tests.time_bounds import assert_fork_is_cheap, fork_cost

MUTABLE = (list, dict, set, bytearray, random.Random, ClankersGame, core.State, core.Seat, core.Obj)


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


def after_turn(i: int, turn: int) -> ClankersGame:
    rng = random.Random(i)
    return until(game(i), rng, at_main(turn), no_attacks(rng))


def test_a_fork_after_8_turns_shares_no_mutable_object_with_the_original():
    for i in range(4):
        g = after_turn(i, 8)
        copy = fork(g)
        assert core.digest(copy.state) == core.digest(g.state)
        assert (copy.known, copy.plays, copy.digest) == (g.known, g.plays, g.digest)
        original = {k for k, o in reachable(g).items() if isinstance(o, MUTABLE)}
        copied = {k for k, o in reachable(copy).items() if isinstance(o, MUTABLE)}
        assert len(copied) > 120  # the holder, the state, the seats, every object, the RNG and their lists
        assert not original & copied


def test_stepping_a_fork_two_turns_leaves_the_original():
    g = after_turn(7, 8)
    before = state_digest(g, PORT.facts(g))
    copy, rng = fork(g), random.Random(70)
    start = copy.state.turn
    while copy.state.turn < start + 2:
        d = PORT.decision(copy)
        assert PORT.apply(copy, rng.choice([a for a in PORT.legal(copy, d) if a.disabled_reason is None])).ok
    assert state_digest(copy, PORT.facts(copy)) != before
    assert state_digest(g, PORT.facts(g)) == before


def pickled_modules(g: ClankersGame) -> set[str]:
    """The module of every global a protocol-2 pickle of the game names (protocol 2 writes each as a GLOBAL opcode)."""
    modules = set()
    for op, arg, _ in pickletools.genops(cloudpickle.dumps(g, protocol=2)):
        if op.name == "GLOBAL":
            modules.add(arg.split(" ")[0])
        assert op.name != "STACK_GLOBAL"
    return modules


def test_the_pickle_names_only_the_core_the_clankers_bot_package_and_the_standard_library():
    g = after_turn(9, 12)
    modules = pickled_modules(g)
    assert "src.engine.clankers_core" in modules and "src.ai.clankers.port" in modules
    outside = {m for m in modules if m.split(".")[0] not in sys.stdlib_module_names
               and m != "src.engine.clankers_core" and not m.startswith("src.ai.clankers.")}
    assert not outside, outside


def test_fork_round_trip_time_at_turns_4_8_and_12():
    """At turn 8, ``assert_fork_is_cheap`` (PLAN §1.3 and §5): no slower than a deep copy of the same game,
    and at most 15 ms of CPU on the reference machine. ``fork_for_seat`` (a fork and a redeal) is recorded."""
    times, worlds = {}, {}
    rng = random.Random(5)
    g = game(5)
    for turn in (4, 8, 12):
        until(g, rng, at_main(turn), no_attacks(rng))
        times[turn] = fork_cost(g)
        dealt = []
        for k in range(7):
            start = time.process_time()
            fork_for_seat(g, "p1", PORT, random.Random(k))
            dealt.append((time.process_time() - start) * 1000)
        worlds[turn] = statistics.median(dealt)
    load = os.getloadavg()[0]
    for turn, cost in times.items():
        print(f"\nclankers turn {turn}: fork and deep copy CPU ms, fork per deep copy, fork CPU ms on the reference "
              f"machine {tuple(round(x, 3) for x in cost)}; fork_for_seat (fork and redeal) median {worlds[turn]:.3f} ms "
              f"CPU; load average {load:.1f}")
    assert_fork_is_cheap(times[8])
