"""The action that ends a game returns at once with the final state.

The server used to wait for a "processed" signal that only the engine's next
human prompt sends. Once the game is over no prompt comes, so the last action
of a game hung: 30 s for an End Turn (then "action timed out"), 5 s for any
other action, and the end showed only after a reload. Each test plays a real
match made by the match route, sets up a position where the human's next
action ends the game at once, submits it, and checks the request returns
within 1 s with the final state pushed to the client.
"""

from __future__ import annotations

import asyncio
import random
import time

import pytest
from fastapi import BackgroundTasks

from src.engine.types import CardType, ZoneType
from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.routes.match import create_match
from src.server.session import session_manager

SEED = 20261213
BOUND_S = 1.0

# The answer a mode gives when the human is asked while the bot is active.
_OFF_TURN_ANSWER = {"minecraft": "MC_DECLARE_BLOCKERS", "finance": "FIN_DECLARE_BLOCKERS"}


async def new_match(game_mode: str, **fields):
    """A human-vs-bot session made by the match route, with seeded decks."""
    random.seed(SEED)
    original = session_manager.create_session

    async def seeded(*args, **kwargs):
        made = await original(*args, **kwargs)
        made.game.state.rng_seed = SEED
        return made

    session_manager.create_session = seeded  # type: ignore[method-assign]
    try:
        response = await create_match(
            request=CreateMatchRequest(
                mode="human_vs_bot", game_mode=game_mode, player_name="Human",
                ai_difficulty=fields.pop("ai_difficulty", "medium"), **fields,
            ),
            background_tasks=BackgroundTasks(),
        )
    finally:
        session_manager.create_session = original  # type: ignore[method-assign]
    session = session_manager.get_session(response.match_id)
    session.spectator_delay_ms = 0
    return session, response.player_id, response.opponent_id


async def wait_for_human_turn(session, human, loop_task, timeout: float = 120.0) -> None:
    """Wait until the engine asks the human for a move on the human's turn.

    A choice the engine puts to the human meanwhile (a Pokémon opening or
    promotion) is answered with its first options, as the recorder does.
    """
    loop = asyncio.get_running_loop()
    deadline = loop.time() + timeout
    while True:
        if loop_task.done():
            loop_task.result()
            raise AssertionError("the game loop ended before the human was asked")
        mulligan = session._pending_mulligan_futures.get(human)
        if mulligan is not None and not mulligan.done():
            await session.handle_action(
                PlayerActionRequest(action_type="MC_MULLIGAN_DECISION", player_id=human, keep=True))
        waiting, choice = session._pending_choice_future, session.game.get_pending_choice_for_player(human)
        if waiting is not None and not waiting.done() and session._pending_choice_player_id == human and choice:
            first = [o.get("id") if isinstance(o, dict) else o for o in choice.options[:choice.min_choices]]
            await session.handle_choice(choice.id, human, first)
        future = session._pending_action_future
        if future is not None and not future.done() and session._pending_player_id == human:
            if session.game.get_active_player() == human:
                return
            answer = _OFF_TURN_ANSWER[session.game.state.game_mode]
            await session.handle_action(PlayerActionRequest(action_type=answer, player_id=human))
        if loop.time() > deadline:
            raise AssertionError("the human was never asked for a move")
        await asyncio.sleep(0.005)


def put_on_battlefield(session, owner, card_def):
    obj = session.game.create_object(
        name=card_def.name, owner_id=owner, zone=ZoneType.BATTLEFIELD,
        characteristics=card_def.characteristics, card_def=card_def,
    )
    obj.state.summoning_sickness = False
    return obj


def _deck_card(session, pid, card_type):
    return next(
        cd for cd in session.deck_card_defs_by_player[pid]
        if card_type in cd.characteristics.types and (cd.characteristics.power or 0) >= 1
    )


async def _empty_bot_library_then_end_turn(session, human, bot, end_type):
    session.game.state.zones[f"library_{bot}"].objects.clear()
    return PlayerActionRequest(action_type=end_type, player_id=human)


async def _hearthstone_lethal_attack(session, human, bot):
    minion = put_on_battlefield(session, human, _deck_card(session, human, CardType.MINION))
    session.game.state.players[bot].life = 1
    hero = session.game.state.players[bot].hero_id
    return PlayerActionRequest(action_type="HS_ATTACK", player_id=human, source_id=minion.id, targets=[[hero]])


async def _finance_lethal_attack_then_close(session, human, bot):
    trader = put_on_battlefield(session, human, _deck_card(session, human, CardType.FIN_TRADER))
    session.game.state.players[bot].life = 1
    declared = await session.handle_action(
        PlayerActionRequest(action_type="FIN_DECLARE_ATTACKERS", player_id=human, source_id=trader.id)
    )
    assert declared[0], declared
    return PlayerActionRequest(action_type="FIN_END_TURN", player_id=human)


ENDINGS = {
    "pokemon": lambda s, h, b: _empty_bot_library_then_end_turn(s, h, b, "PKM_END_TURN"),
    "yugioh": lambda s, h, b: _empty_bot_library_then_end_turn(s, h, b, "YGO_END_TURN"),
    "minecraft": lambda s, h, b: _empty_bot_library_then_end_turn(s, h, b, "MC_END_TURN"),
    "hearthstone": _hearthstone_lethal_attack,
    "finance": _finance_lethal_attack_then_close,
}


@pytest.mark.parametrize("game_mode", sorted(ENDINGS))
def test_the_action_that_ends_the_game_returns_at_once(game_mode):
    async def run():
        session, human, bot = await new_match(game_mode)
        pushed: list[dict] = []

        async def on_state_change(pid, dump):
            pushed.append(dump)

        session.on_state_change = on_state_change

        async def play():
            await session.start_game()
            await session.run_until_human_input()

        loop_task = asyncio.ensure_future(play())
        try:
            await wait_for_human_turn(session, human, loop_task)
            request = await ENDINGS[game_mode](session, human, bot)

            started = time.monotonic()
            ok, message = await session.handle_action(request)
            elapsed = time.monotonic() - started

            assert session.game.is_game_over(), "the set-up position did not end the game"
            assert elapsed < BOUND_S, f"{request.action_type} took {elapsed:.2f}s: {(ok, message)}"
            assert ok, message
            assert session.get_client_state(human).is_game_over
            await asyncio.wait_for(loop_task, timeout=BOUND_S)
            assert any(dump.get("is_game_over") for dump in pushed), "no final state was pushed"
        finally:
            if not loop_task.done():
                loop_task.cancel()

    asyncio.run(run())


def test_finish_match_releases_every_waiter():
    """A request waiting on the processed event, a pending choice and a
    pending mulligan are all released by the end of the match, and none of
    them raises into the request handler; a released mulligan keeps."""

    async def run():
        session, human, bot = await new_match("pokemon")
        loop = asyncio.get_running_loop()
        processed = asyncio.Event()
        session._action_processed_event = processed
        session._pending_choice_future = loop.create_future()
        mulligan = loop.create_future()
        session._pending_mulligan_futures[human] = mulligan
        waiter = asyncio.ensure_future(processed.wait())

        session.game.state.players[bot].has_lost = True
        session.finish_match()

        assert session.is_finished and session.winner_id == human
        assert await asyncio.wait_for(waiter, timeout=BOUND_S) is True
        assert mulligan.result() is True
        assert session._pending_choice_future.done()

    asyncio.run(run())


def test_a_magic_move_sent_while_its_prompt_is_still_being_pushed_is_taken():
    """The person's answer can arrive while the state that asks for it is still going out.

    The prompt then waited on the session's reference, which taking the move had
    cleared: the game loop died with a TypeError and the match stood still. Every
    answer here, each choice (the opening hand) and each pass, comes from inside
    the push of its own prompt.
    """
    async def run():
        session, human, _bot = await new_match("mtg")
        answers: list[asyncio.Task] = []
        passed: list[tuple[bool, str]] = []

        async def answer_choice(choice):
            first = [o.get("id") if isinstance(o, dict) else o for o in choice.options[:max(1, choice.min_choices)]]
            await session.handle_choice(choice.id, human, first)

        async def answer_pass():
            passed.append(await session.handle_action(PlayerActionRequest(action_type="PASS", player_id=human)))

        async def push(pid, _state):
            if pid != human:
                return
            choice = session.game.get_pending_choice_for_player(human)
            if choice and session._pending_choice_player_id == human:
                answers.append(asyncio.create_task(answer_choice(choice)))
            elif session._pending_player_id == human and len(passed) < 3:
                answers.append(asyncio.create_task(answer_pass()))
            # The push is still going out while the answer is taken.
            await asyncio.sleep(0.01)

        session.on_state_change = push
        await session.start_game()
        loop_task = asyncio.create_task(session.run_until_human_input())
        try:
            for _ in range(2000):
                if len(passed) >= 3 or loop_task.done():
                    break
                await asyncio.sleep(0.01)
            if loop_task.done():
                loop_task.result()
            assert [ok for ok, _message in passed[:3]] == [True, True, True], passed
        finally:
            loop_task.cancel()
            await asyncio.gather(loop_task, *answers, return_exceptions=True)
            await session_manager.remove_session(session.id)

    asyncio.run(run())
