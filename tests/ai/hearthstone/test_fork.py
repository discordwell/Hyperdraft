"""The core's fork on Hearthstone, through the port (HS-9 step 4; PLAN §1.3).

On a seeded game, Mage against Warrior, the legacy bot (hard) on both seats, played through the port:

1. after 8 turns no closure of a fork points at the original;
2. stepping a fork two turns through ``apply`` leaves the original's digest (with the port's facts) unchanged;
3. a fork of a game a live server session holds, at the person's turn with the person's move pending, holds no
   session, future or event, and plays on through ``apply`` to the next turn while the live game waits unchanged;
4. the round trip at turns 4, 8 and 12 through ``tests.time_bounds.fork_cost``, and the gate at turn 8
   (``assert_fork_is_cheap``: no slower than a deep copy of the same game, at most 15 ms of CPU on the reference
   machine);
5. the cost table the next units budget on (printed with ``-s``): a fork and a step (``legal`` and one
   ``apply``) at turns 4, 8 and 12 on a Vanilla, a Riftclash and a Frierenrift pairing, in ms of CPU on the
   reference machine (each sample converted by a calibration taken right before it), p50 and p95.
"""
from __future__ import annotations

import asyncio
import statistics

import cloudpickle
import pytest

from src.ai.core.calibration import REFERENCE_CALIBRATION_MS, assert_versions, calibration, cpu_ms
from src.ai.core.fork import closure_census, fork, state_digest
from src.ai.core.port import Decision
from src.ai.hearthstone.port import PORT
from src.ai.hearthstone.registry import _Legacy, deal
from tests.ai.core.test_fork import reachable
from tests.ai.hearthstone.test_port import played
from tests.time_bounds import assert_fork_is_cheap, fork_cost

SEED = 7
TIMED_TURNS = (4, 8, 12)
PAIRINGS = (("Mage", "Warrior"), ("Riftclash Pyromancer", "Riftclash Cryomancer"),
            ("Frierenrift Frieren", "Frierenrift Macht"))


def digest(game) -> str:
    return state_digest(game, PORT.facts(game))


def legacy_until(game, turn: int, bots: dict):
    """Play the legacy bot on both seats through the port until ``turn`` starts (or the game ends)."""
    while (d := PORT.decision(game)) is not None and game.state.turn_number < turn:
        end = bots[d.seat].decide(game, d, PORT)
        if PORT.decision(game) is None:
            break
        assert PORT.apply(game, end).ok
    return PORT.decision(game)


def _legacy_bots(game):
    from src.ai.hearthstone_adapter import HearthstoneAIAdapter
    return {pid: _Legacy(HearthstoneAIAdapter(difficulty="hard")) for pid in game.state.players}


@pytest.fixture(scope="module")
def table():
    game = deal(SEED, "Mage", "Warrior")
    PORT.start(game)
    bots = _legacy_bots(game)
    costs, at_8 = {}, None
    for turn in TIMED_TURNS:
        assert legacy_until(game, turn, bots) is not None, f"the game ended before turn {turn}"
        costs[turn] = fork_cost(game)
        if turn == 8:
            at_8 = fork(game)
    return costs, at_8


def _random_until(game, turn, seed=3):
    import random
    rng = random.Random(seed)
    while (d := PORT.decision(game)) is not None and game.state.turn_number < turn:
        enabled = [a for a in PORT.legal(game, d) if a.disabled_reason is None]
        assert PORT.apply(game, rng.choice(enabled)).ok


def test_closures_point_only_into_the_fork(table):
    at_8 = table[1]
    copy = fork(at_8)
    to_original, to_copy = closure_census(copy, at_8)
    assert to_original == 0 and to_copy > 0, (to_original, to_copy)


def test_stepping_a_fork_two_turns_leaves_the_original(table):
    original = table[1]
    before = digest(original)
    copy = fork(original)
    assert digest(copy) == before
    start = copy.state.turn_number
    _random_until(copy, start + 2)
    assert copy.state.turn_number >= start + 2 or PORT.decision(copy) is None
    assert digest(copy) != before
    assert digest(original) == before


def test_the_fork_at_turn_8_is_cheap(table):
    costs = table[0]
    print("\nfork round trip (fork ms here, deep copy ms here, fork per deep copy, fork ms on the reference machine):")
    for turn, cost in costs.items():
        print(f"  turn {turn}: {cost.fork_cpu_ms:.2f}, {cost.deep_copy_cpu_ms:.2f}, {cost.fork_per_deep_copy:.2f}, "
              f"{cost.fork_reference_ms:.2f}")
    assert_fork_is_cheap(costs[8])


async def test_a_fork_of_a_game_a_live_session_holds_cuts_the_session_and_plays_on():
    from src.server.session import GameSession
    from tests.server.test_mode_loop import new_match, wait_for_human_turn

    session, human, bot = await new_match("hearthstone")

    async def run():
        await session.start_game()
        await session.run_until_human_input()

    loop_task = asyncio.ensure_future(run())
    try:
        await wait_for_human_turn(session, human, loop_task)
        game = session.game
        pending = session._pending_action_future
        assert pending is not None and not pending.done()
        with pytest.raises(TypeError, match="pickle"):
            cloudpickle.dumps(game)
        live = digest(game)

        copy = fork(game)

        held = reachable(copy).values()
        assert not [o for o in held if isinstance(o, (GameSession, asyncio.Future, asyncio.Event))]
        assert copy.turn_manager.human_action_handler is None
        assert PORT.decision(copy) == Decision(human, "main")
        start = copy.state.turn_number
        _random_until(copy, start + 1)
        assert copy.state.turn_number == start + 1 or PORT.decision(copy) is None
        assert digest(game) == live
        assert session.game is game and session._pending_action_future is pending and not pending.done()
    finally:
        loop_task.cancel()


def _reference_ms(work) -> float:
    """``work``'s CPU ms converted to the reference machine by a calibration taken right before it."""
    cal = cpu_ms(calibration)
    return cpu_ms(work) * REFERENCE_CALIBRATION_MS / cal


def _pct(values, q):
    ordered = sorted(values)
    return ordered[min(len(ordered) - 1, round(q / 100 * (len(ordered) - 1)))]


def test_the_cost_table():
    """Prints a fork's and a step's cost (module docstring, item 5); asserts only that every cell was read."""
    assert_versions()
    rows = []
    for pairing in PAIRINGS:
        for turn in TIMED_TURNS:
            game = played(SEED, *pairing, turn)
            d = PORT.decision(game)
            if d is None:
                continue
            cost = fork_cost(game)
            forks = [_reference_ms(lambda: fork(game)) for _ in range(15)]
            steps = []
            for action in [a for a in PORT.legal(game, d) if a.disabled_reason is None]:
                copy = fork(game)
                steps.append(_reference_ms(lambda: (PORT.legal(copy, d), PORT.apply(copy, action))))
            rows.append((pairing[0], turn, len(steps), statistics.median(forks), _pct(forks, 95),
                         cost.deep_copy_cpu_ms * REFERENCE_CALIBRATION_MS / statistics.median(
                             [cpu_ms(calibration) for _ in range(5)]),
                         statistics.median(steps), _pct(steps, 95)))
    print("\npairing, turn, actions, fork p50, fork p95, deep copy, step p50, step p95 (ms of CPU, reference machine)")
    for row in rows:
        print(f"  {row[0]:<22} {row[1]:>2} {row[2]:>3}  " + "  ".join(f"{v:6.2f}" for v in row[3:]))
    assert len(rows) == len(PAIRINGS) * len(TIMED_TURNS)
