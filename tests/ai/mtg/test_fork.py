"""The core's fork on Magic through the port (MTG-9, step 8; PLAN §1.3).

On seeded random-legal games played through ``PORT``:

1. after 8 turns no closure of a fork points at the original;
2. stepping a fork two turns leaves the original's digest (with the port's facts) unchanged;
3. a fork of a game a live ``GameSession`` holds, with a person's action pending, holds no
   session, future or event, and the port plays on from it;
4. resumption: a fork taken at a ``main``, at a ``respond`` with a spell on the stack, at an
   ``attack``, at a ``block`` and at an open ``choice`` takes the original's actions for two
   turns and is equal to it at every decision;
5. replay: one seeded game in two processes under ``PYTHONHASHSEED`` 1 and 2 has the same digest
   at every decision;
6. costs at turns 4, 8 and 12 (printed with ``-s``): a fork's round trip and ``apply`` and
   ``legal`` at p50 and p95 on a served pairing; and the gate, at most 15 ms of CPU time for a fork
   at turn 8 (PLAN §1.3), on the core's MTG fixture decks (``tests/ai/core/conftest.py``: Mono-Red
   Aggro against Dimir Control, the game the brief writer measured), played through the port.
   A served pairing's fork is recorded, not gated: it holds more interceptor closures (259 KB
   pickled at turn 8 against the fixture's 149 KB), and its CPU time rose from 9.7 ms on a Mac
   at load 14 to 20 ms on a Linux box running several suites (MTG-9's report).
"""
from __future__ import annotations

import asyncio
import json
import os
import random
import statistics
import subprocess
import sys
import time
from pathlib import Path

import cloudpickle
import pytest

from src.ai.core.bench import RandomLegal
from src.ai.core.fork import closure_census, fork, state_digest
from src.ai.mtg.port import PORT
from src.ai.mtg.registry import deal
from tests.ai.core.test_fork import reachable

REPO = Path(__file__).resolve().parents[3]
DECKS = ("mono_red_netdeck", "golgari_midrange_netdeck")
SEED = 8
TIMED_TURNS = (4, 8, 12)
FORK_LIMIT_MS = 15.0


def digest(game) -> str:
    return state_digest(game, PORT.facts(game))


def bots_for(game, seed):
    return {pid: RandomLegal(pid, random.Random(seed * 10 + k)) for k, pid in enumerate(game.state.players)}


def play_until(game, bots, stop, trace=None, timing=None):
    """Random-legal play through the port until ``stop(game, decision)``; the decision reached."""
    while (d := PORT.decision(game)) is not None and not stop(game, d):
        t = time.perf_counter()
        legal = PORT.legal(game, d)
        t_legal = time.perf_counter()
        action = bots[d.seat].rng.choice([a for a in legal if a.disabled_reason is None])  # RandomLegal.decide
        t_choose = time.perf_counter()
        result = PORT.apply(game, action)
        t_apply = time.perf_counter()
        assert result.ok, (action.id, result.reason)
        if trace is not None:
            trace.append(action.id)
        if timing is not None:
            timing["legal"].append((t_legal - t) * 1000)
            timing["apply"].append((t_apply - t_choose) * 1000)
    return PORT.decision(game)


def at_turn(turn):
    return lambda g, d: g.state.turn_number >= turn and d.kind == "main"


def fork_cost(game, n=7):
    walls, cpus = [], []
    for _ in range(n):
        t, c = time.perf_counter(), time.thread_time()
        fork(game)
        cpus.append((time.thread_time() - c) * 1000)
        walls.append((time.perf_counter() - t) * 1000)
    return {"wall_ms": min(walls), "cpu_ms": min(cpus), "wall_p50_ms": statistics.median(walls)}


@pytest.fixture(scope="module")
def played():
    game = deal(SEED, *DECKS)
    PORT.start(game)
    bots = bots_for(game, SEED)
    costs, at_8 = {}, None
    timing = {"legal": [], "apply": []}
    for turn in TIMED_TURNS:
        assert play_until(game, bots, at_turn(turn), timing=timing) is not None, f"the game ended before turn {turn}"
        costs[turn] = fork_cost(game)
        if turn == 8:
            at_8 = fork(game)
    return game, costs, at_8, timing


def test_closures_point_only_into_the_fork(played):
    at_8 = played[2]
    copy = fork(at_8)
    to_original, to_copy = closure_census(copy, at_8)
    assert to_original == 0 and to_copy > 0, (to_original, to_copy)


def test_stepping_a_fork_two_turns_leaves_the_original(played):
    original = played[2]
    before = digest(original)
    copy = fork(original)
    assert digest(copy) == before
    start = copy.state.turn_number
    play_until(copy, bots_for(copy, 3), lambda g, d: g.state.turn_number >= start + 2)
    assert digest(copy) != before
    assert digest(original) == before


async def test_a_fork_of_a_game_a_live_session_holds_cuts_the_session_and_plays_on(played):
    from src.server.session import GameSession

    game = fork(played[2])
    seat = list(game.state.players)[0]
    session = GameSession(id="mtg-fork-test", game=game, mode="human_vs_bot")
    session.human_players = {seat}
    pending = session._pending_action_future = asyncio.get_running_loop().create_future()
    processed = session._action_processed_event = asyncio.Event()

    async def on_state_change(player_id, state):
        return None

    session.on_state_change = on_state_change
    with pytest.raises(TypeError, match="pickle"):
        cloudpickle.dumps(game)

    copy = fork(game)

    held = reachable(copy).values()
    assert not [o for o in held if isinstance(o, (GameSession, asyncio.Future, asyncio.Event))]
    handlers = [copy.priority_system.get_human_action, copy.priority_system.get_ai_action,
                copy.priority_system.on_action_processed, copy.combat_manager.get_attack_declarations,
                copy.combat_manager.get_block_declarations, copy.get_mulligan_decision,
                getattr(copy, "get_mulligan_bottom", None)]
    assert handlers == [None] * len(handlers)
    assert session.game is game and session._pending_action_future is pending and not pending.done()
    assert session._action_processed_event is processed and not processed.is_set()
    start = copy.state.turn_number
    play_until(copy, bots_for(copy, 5), lambda g, d: g.state.turn_number >= start + 2)
    assert PORT.decision(copy) is None or copy.state.turn_number >= start + 2
    pending.cancel()


def _stack_spell(game, d):
    return d.kind == "respond" and any(getattr(i, "card_id", None) for i in game.stack.items)


RESUME_AT = {
    "main": lambda g, d: d.kind == "main" and g.state.turn_number >= 3,
    "respond with a spell on the stack": _stack_spell,
    "attack": lambda g, d: d.kind == "attack",
    "block": lambda g, d: d.kind == "block",
    "choice": lambda g, d: d.kind in ("choice", "target") and g.state.turn_number >= 1,
}


@pytest.mark.parametrize("where", list(RESUME_AT))
def test_a_fork_taken_at_a_decision_plays_on_as_the_original(where):
    for seed in range(40, 80):
        game = deal(seed, "sc32_2026_02_03_4th_izzet_lessons_netdeck", "golgari_midrange_netdeck")
        PORT.start(game)
        if play_until(game, bots_for(game, seed), RESUME_AT[where]) is not None:
            break
    else:
        pytest.skip(f"no {where} decision in 40 seeded games")
    copy = fork(game)
    assert digest(copy) == digest(game)
    start = game.state.turn_number
    trace, digests = [], []
    bots = bots_for(game, seed + 1000)

    def note(g, d):
        digests.append(digest(g))
        return g.state.turn_number >= start + 2

    play_until(game, bots, note, trace=trace)
    assert len(trace) > 3
    for k, action_id in enumerate(trace):
        assert digest(copy) == digests[k], f"the fork differs before its action {k}"
        d = PORT.decision(copy)
        action = next(a for a in PORT.legal(copy, d) if a.id == action_id)
        assert PORT.apply(copy, action).ok
    assert digest(copy) == digests[len(trace)]


REPLAY = """
import json, random, sys
sys.path.insert(0, ".")
from src.ai.core.bench import RandomLegal
from src.ai.core.fork import state_digest
from src.ai.mtg.port import PORT
from src.ai.mtg.registry import deal
game = deal(21, "azorius_simulacrum_netdeck", "simic_ouroboroid_netdeck")
PORT.start(game)
bots = {pid: RandomLegal(pid, random.Random(5 + k)) for k, pid in enumerate(game.state.players)}
out = []
while (d := PORT.decision(game)) is not None and game.state.turn_number <= 20:
    out.append(state_digest(game, PORT.facts(game)))
    assert PORT.apply(game, bots[d.seat].decide(game, d, PORT)).ok
out.append(state_digest(game, PORT.facts(game)))
print(json.dumps(out))
"""


def test_one_seeded_game_replays_alike_under_two_hash_seeds():
    runs = []
    for hash_seed in ("1", "2"):
        env = dict(os.environ, PYTHONHASHSEED=hash_seed, PYTHONPATH=str(REPO))
        done = subprocess.run([sys.executable, "-c", REPLAY], cwd=REPO, env=env, capture_output=True, text=True,
                              timeout=600)
        assert done.returncode == 0, done.stderr[-2000:]
        runs.append(json.loads(done.stdout.strip().splitlines()[-1]))
    assert len(runs[0]) > 30
    assert runs[0] == runs[1]


def test_costs_are_recorded_at_turns_4_8_and_12(played):
    _game, costs, _at_8, timing = played
    assert sorted(costs) == list(TIMED_TURNS)
    for seed in range(60, 64):  # more decisions for apply and legal: four more games to turn 12
        game = deal(seed, "jeskai_control_netdeck", "sc32_2026_02_03_1st_mono_green_landfall_netdeck")
        PORT.start(game)
        play_until(game, bots_for(game, seed), at_turn(12), timing=timing)
    lines = [f"turn {t}: fork {c['wall_ms']:.2f} ms wall (median {c['wall_p50_ms']:.2f}), {c['cpu_ms']:.2f} ms CPU"
             for t, c in sorted(costs.items())]
    for name, times in timing.items():
        ordered = sorted(times)
        lines.append(f"{name}: p50 {statistics.median(ordered):.3f} ms, p95 {ordered[int(0.95 * (len(ordered) - 1))]:.3f} ms "
                     f"over {len(ordered)} calls")
    print("\nMTG port costs, load average %s:\n  " % (os.getloadavg(),) + "\n  ".join(lines))


def _fixture_game(seed):
    """The core's MTG fixture deal (``tests/ai/core/conftest.py``), for the port."""
    from src.cards import ALL_CARDS
    from src.decks import standard_decks
    from src.decks.deck import load_deck
    from src.engine.game import Game

    random.seed(seed)
    game = Game()
    p1, p2 = game.add_player("P1"), game.add_player("P2")
    for card in load_deck(ALL_CARDS, standard_decks.MONO_RED_AGGRO):
        game.add_card_to_library(p1.id, card)
    for card in load_deck(ALL_CARDS, standard_decks.DIMIR_CONTROL):
        game.add_card_to_library(p2.id, card)
    game.state.rng_seed = seed
    game.shuffle_library(p1.id)
    game.shuffle_library(p2.id)
    return game


def test_a_fork_of_the_core_fixture_at_turn_8_costs_at_most_15_ms_of_cpu():
    game = _fixture_game(SEED)
    PORT.start(game)
    costs = {}
    for turn in TIMED_TURNS:
        assert play_until(game, bots_for(game, SEED), at_turn(turn)) is not None, f"the game ended before turn {turn}"
        costs[turn] = fork_cost(game)
    print("\nMTG port fork, core fixture decks, load average %s: %s" % (
        os.getloadavg(), {t: round(c["cpu_ms"], 2) for t, c in costs.items()}))
    assert costs[8]["cpu_ms"] <= FORK_LIMIT_MS, costs[8]
