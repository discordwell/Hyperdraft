"""A person's Yu-Gi-Oh! moves: the engine checks each one and says why it refuses.

Most tests play a real match made by the match route (``tests/server/test_mode_loop.py``'s
``new_match``) up to the person's first turn, put cards where the test needs them, and send
requests through ``session.handle_action``, the path a browser's move takes. The others drive
the engine directly with ``_execute_action``, the call every seat's move goes through.
"""
from __future__ import annotations

import asyncio
import contextlib

from src.cards.yugioh.ygo_starter import LUSTER_DRAGON, MIRROR_FORCE
from src.engine.types import ZoneType
from src.engine.yugioh_types import YGOPhase
from src.server.models import PlayerActionRequest
from src.server.session import session_manager
from tests.server.test_mode_loop import new_match, wait_for_human_turn
from tests.test_yugioh_battle import _place


@contextlib.asynccontextmanager
async def _persons_turn():
    """A human-vs-bot Yu-Gi-Oh! match at the person's first Main Phase 1 (game turn 2)."""
    session, human, bot = await new_match("yugioh")

    async def play():
        await session.start_game()
        await session.run_until_human_input()

    loop_task = asyncio.ensure_future(play())
    try:
        await wait_for_human_turn(session, human, loop_task)
        yield session, human, bot, loop_task
    finally:
        if not loop_task.done():
            loop_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await loop_task
        await session_manager.remove_session(session.id)


async def _send(session, human, **fields):
    """Send one request; return the answer and the log lines it wrote."""
    before = len(session._game_log)
    answer = await session.handle_action(PlayerActionRequest(player_id=human, **fields))
    return answer, [entry.text for entry in session._game_log[before:]]


def _run(coro):
    return asyncio.run(coro)


# --- Step 1: the engine answers, the server passes the answer on ---------------------------------


def test_a_face_down_monster_changes_position_only_by_flip_summon():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            monster = _place(session.game, human, LUSTER_DRAGON, ZoneType.MONSTER_ZONE,
                             position="face_down_def")
            answer, lines = await _send(session, human, action_type="YGO_CHANGE_POSITION",
                                        card_id=monster.id)
            return answer, lines, monster.state.ygo_position

    answer, lines, position = _run(run())
    assert answer == (False, "Flip Summon a face-down monster instead.")
    assert position == "face_down_def"
    assert lines == []


def test_a_chain_pass_has_nothing_to_respond_to():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            return await _send(session, human, action_type="YGO_CHAIN_PASS")

    answer, lines = _run(run())
    assert answer == (False, "There is nothing to respond to.")
    assert lines == []


def test_a_monster_set_this_turn_cannot_be_flip_summoned():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            monster = _place(session.game, human, LUSTER_DRAGON, ZoneType.MONSTER_ZONE,
                             position="face_down_def")
            monster.state.turns_set = 0
            answer, lines = await _send(session, human, action_type="YGO_FLIP_SUMMON",
                                        card_id=monster.id)
            return answer, lines, monster.state.ygo_position

    answer, lines, position = _run(run())
    assert answer[0] is False, answer
    assert position == "face_down_def"
    assert lines == []


def test_an_accepted_normal_summon_answers_ok_and_writes_its_line():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            monster = _place(session.game, human, LUSTER_DRAGON, ZoneType.HAND)
            answer, lines = await _send(session, human, action_type="YGO_NORMAL_SUMMON",
                                        card_id=monster.id)
            return answer, lines, monster.zone

    answer, lines, zone = _run(run())
    assert answer[0] is True, answer
    assert zone == ZoneType.MONSTER_ZONE
    assert lines == ["Human Normal Summoned Luster Dragon!"]


# --- Step 2: each phase takes its own moves; the End Phase line says what happened ----------------


def test_an_attack_in_main_phase_1_is_refused():
    async def run():
        async with _persons_turn() as (session, human, bot, _loop):
            monster = _place(session.game, human, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
            answer, lines = await _send(session, human, action_type="YGO_DIRECT_ATTACK",
                                        source_id=monster.id)
            return answer, lines, session.game.state.players[bot].lp

    answer, lines, bot_lp = _run(run())
    assert answer == (False, "Attacks happen in the Battle Phase.")
    assert bot_lp == 8000
    assert lines == []


def test_end_phase_moves_to_the_battle_phase_and_then_to_main_phase_2():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            phases = []
            first = await _send(session, human, action_type="YGO_END_PHASE")
            phases.append(session.game.turn_manager.ygo_turn_state.phase)
            second = await _send(session, human, action_type="YGO_END_PHASE")
            phases.append(session.game.turn_manager.ygo_turn_state.phase)
            return first, second, phases

    first, second, phases = _run(run())
    assert first == ((True, ""), ["Human moved to the Battle Phase."])
    assert phases[0] == YGOPhase.BATTLE_STEP
    assert second == ((True, ""), ["Human moved to Main Phase 2."])
    assert phases[1] == YGOPhase.MAIN2


def test_a_set_in_the_battle_phase_is_refused():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            card = _place(session.game, human, MIRROR_FORCE, ZoneType.HAND)
            moved = await _send(session, human, action_type="YGO_END_PHASE")
            assert moved[0][0] is True, moved
            answer, lines = await _send(session, human, action_type="YGO_SET_SPELL_TRAP",
                                        card_id=card.id)
            return answer, lines, card.zone

    answer, lines, zone = _run(run())
    assert answer == (False, "You can only attack in the Battle Phase.")
    assert zone == ZoneType.HAND
    assert lines == []
