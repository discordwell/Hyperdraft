"""A fork is a coherent copy of a live game that shares nothing with it, even when a server session holds the game."""
from __future__ import annotations

import asyncio
import gc
import os
import random
import subprocess
import sys
import types
from pathlib import Path

import cloudpickle
import pytest

from src.ai.core.fork import Mold, closure_census, fork, fork_for_seat, fork_world, game_ids, state_digest
from src.ai.core.seeds import bot_rng

REPO = Path(__file__).resolve().parents[3]


def reachable(root) -> dict[int, object]:
    """Everything the root holds, short of modules, classes and module globals."""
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


def game_parts(game) -> set[int]:
    state = game.state
    parts = [game, state, *state.objects.values(), *state.players.values(), *state.zones.values(), *state.interceptors.values()]
    return {id(part) for part in parts}


def test_fork_closures_point_only_into_the_fork(table):
    copy = fork(table.game)

    to_original, to_copy = closure_census(copy, table.game)

    assert (to_original, to_copy > 0) == (0, True)
    assert not game_parts(table.game) & reachable(copy).keys()


async def test_stepping_a_fork_two_turns_leaves_the_original(table):
    before = state_digest(table.game)
    copy = fork(table.game)
    assert state_digest(copy) == before

    for _ in range(2):
        await copy.turn_manager.run_turn()

    assert state_digest(copy) != before
    assert state_digest(table.game) == before


def test_fork_world_copies_only_a_world(table, port):
    seat = table.seats[0]
    world = fork_for_seat(table.game, seat, port, bot_rng(3))
    inner = fork_world(world)

    assert state_digest(inner) == state_digest(world) and game_ids(inner) == game_ids(world)
    assert fork_world(inner) is not inner
    for not_a_world in (table.game, fork(table.game)):
        with pytest.raises(ValueError, match="world"):
            fork_world(not_a_world)


def test_digest_is_blind_to_ids(table, replayed_table):
    assert replayed_table.seats != table.seats
    assert state_digest(replayed_table.game) == state_digest(table.game)


def test_fork_cost_is_recorded_at_turns_4_and_8(table):
    assert sorted(table.cost) == [4, 8]
    for turn, cost in sorted(table.cost.items()):
        print(f"\n{table.name} turn {turn}: fork {cost['fork_ms']:.1f} ms, redeal {cost['redeal_ms']:.2f} ms, "
              f"blob {cost['blob_kb']:.0f} KB")


async def test_fork_cuts_a_live_server_session(table):
    from src.server.session import GameSession

    game = fork(table.game)
    session = GameSession(id="fork-test", game=game, mode="human_vs_bot")
    session.human_players = {table.seats[0]}
    if table.name == "hearthstone":
        await session.mode_adapter.setup_game(session)
        assert game.turn_manager.human_action_handler is not None  # a server lambda over the session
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
                getattr(copy.turn_manager, "human_action_handler", None)]
    assert handlers == [None] * len(handlers)
    assert session.game is game and session._pending_action_future is pending and not pending.done()
    assert session._action_processed_event is processed and not processed.is_set()
    assert game.priority_system.get_human_action.__self__ is session
    pending.cancel()


def test_core_imports_no_server_code():
    probe = "import sys, src.ai.core; print(sorted(m for m in sys.modules if m.startswith('src.server')))"
    run = subprocess.run([sys.executable, "-c", probe], cwd=REPO, capture_output=True, text=True,
                         env={**os.environ, "PYTHONPATH": str(REPO)})
    assert (run.returncode, run.stdout.splitlines()[-1:]) == (0, ["[]"]), run.stderr


class Counter:
    """A game of plain data that copies itself."""

    def __init__(self):
        self.hidden, self.moves, self._core_world_seat = 7, [], None

    def copied(self):
        copy = Counter()
        copy.hidden, copy.moves, copy._core_world_seat = self.hidden, self.moves[:], self._core_world_seat
        return copy


def test_a_game_that_copies_itself_is_dealt_and_molded_like_any_other():
    class Port:
        def redeal(self, world, seat, rng):
            world.hidden = rng.random()

    game = Counter()
    world = fork_for_seat(game, "p1", Port(), random.Random(1))
    mold = Mold(world)
    world.moves.append("later")
    first, second = mold.cast(), mold.cast()
    first.moves.append("mine")

    assert game.hidden == 7 and world.hidden != 7 and first.hidden == world.hidden
    assert second.moves == [] and fork_world(second).moves == []
    with pytest.raises(ValueError):
        Mold(game)
