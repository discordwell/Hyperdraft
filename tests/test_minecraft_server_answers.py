"""A Minecraft move's answer is the engine's.

The server answered "Action accepted" to every Minecraft move, even one the
engine refused, and wrote the move's log line anyway: a player saw a tapped
Worker "mine" with a success answer and "Human assigned a worker to mine." in
the log, and nothing was mined. Each test plays a real match made by the
match route, waits for the human's turn, and submits the move through the
session, as the client's request does.
"""

from __future__ import annotations

import asyncio

from src.cards.minecraft import MINECRAFT_CARDS
from src.engine.types import ZoneType
from src.server.models import PlayerActionRequest
from src.server.routes.match import submit_action
from tests.server.test_mode_loop import new_match, wait_for_human_turn


def _put(session, pid, name, **state):
    card = MINECRAFT_CARDS[name]
    obj = session.game.create_object(
        name=card.name, owner_id=pid, zone=ZoneType.BATTLEFIELD,
        characteristics=card.characteristics, card_def=card,
    )
    for field, value in state.items():
        setattr(obj.state, field, value)
    return obj


def _on_human_turn(check):
    """Run ``check(session, human, bot, loop_task)`` on the human's first turn."""

    async def run():
        session, human, bot = await new_match("minecraft")

        async def push(_pid, _dump):
            return None

        session.on_state_change = push

        async def play():
            await session.start_game()
            await session.run_until_human_input()

        loop_task = asyncio.ensure_future(play())
        try:
            await wait_for_human_turn(session, human, loop_task)
            await check(session, human, bot, loop_task)
        finally:
            loop_task.cancel()

    asyncio.run(run())


def _assign(human, worker, biome_index=0):
    return PlayerActionRequest(
        action_type="MC_ASSIGN_WORKER", player_id=human, source_id=worker.id, biome_index=biome_index)


def test_a_summoning_sick_worker_is_refused_with_the_engines_reason():
    async def check(session, human, bot, loop_task):
        state = session.game.state
        worker = _put(session, human, "Steve's Helper", summoning_sickness=True)
        materials = dict(state.players[human].mc_materials)
        log_at = len(session._game_log)

        assert await session.handle_action(_assign(human, worker)) == (False, "Worker is not ready")
        assert not state.minecraft_biomes[human][0].get("mined")
        assert dict(state.players[human].mc_materials) == materials
        assert session._game_log[log_at:] == []

        await wait_for_human_turn(session, human, loop_task)
        response = await submit_action(session.id, _assign(human, worker))
        assert response.success is False
        assert response.message == "Worker is not ready"
        assert session._game_log[log_at:] == []

    _on_human_turn(check)


def test_a_tapped_worker_is_refused_as_exhausted():
    async def check(session, human, bot, loop_task):
        state = session.game.state
        worker = _put(session, human, "Steve's Helper",
                      summoning_sickness=False, tapped=True, mc_exhausted=True)

        assert await session.handle_action(_assign(human, worker, 1)) == (False, "Worker is exhausted")
        assert not state.minecraft_biomes[human][1].get("mined")

    _on_human_turn(check)


def test_an_avatar_mine_answers_mined_and_writes_its_line():
    async def check(session, human, bot, loop_task):
        state = session.game.state
        assert not state.minecraft_biomes[human][0].get("mined")
        log_at = len(session._game_log)

        answer = await session.handle_action(PlayerActionRequest(
            action_type="MC_AVATAR_ACTION", player_id=human, action_kind="mine", biome_index=0))

        assert answer == (True, "Mined biome")
        assert state.minecraft_biomes[human][0].get("mined")
        assert [e.text for e in session._game_log[log_at:]] == ["Human used an avatar action."]

    _on_human_turn(check)


def _place(session, pid, name, x, y):
    obj = _put(session, pid, name, mc_grid_x=x, mc_grid_y=y)
    session.game.state.minecraft_grid[pid][y][x] = obj.id
    return obj


def test_an_avatar_attack_must_name_a_column():
    """A request naming the Bed and no column hit the Bed through an Iron
    Door and a Cobblestone Wall. Row 2 is the front."""

    async def check(session, human, bot, loop_task):
        state = session.game.state
        for y in range(3):
            state.minecraft_grid[bot][y][1] = None
        bed = _place(session, bot, "Bed", 1, 0)
        door = _place(session, bot, "Iron Door", 1, 1)
        wall = _place(session, bot, "Cobblestone Wall", 1, 2)

        answer = await session.handle_action(PlayerActionRequest(
            action_type="MC_AVATAR_ACTION", player_id=human, action_kind="attack", targets=[[bed.id]]))
        assert answer == (False, "Pick a column to attack")
        assert bed.state.damage == 0
        assert not state.players[human].mc_avatar_action_used

        await wait_for_human_turn(session, human, loop_task)
        answer = await session.handle_action(PlayerActionRequest(
            action_type="MC_AVATAR_ACTION", player_id=human, action_kind="attack",
            targets=[[bed.id]], target_column=1))
        assert answer == (True, "Avatar attacked")
        assert wall.state.damage == 1
        assert bed.state.damage == 0 and door.state.damage == 0

    _on_human_turn(check)


def test_a_block_with_no_attack_pending_is_refused():
    async def check(session, human, bot, loop_task):
        answer = await session.handle_action(PlayerActionRequest(
            action_type="MC_DECLARE_BLOCKERS", player_id=human, blockers=[]))
        assert answer == (False, "No blocks are being declared")

    _on_human_turn(check)
