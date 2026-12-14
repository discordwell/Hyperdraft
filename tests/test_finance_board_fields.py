"""What the Finance board is sent about the cards in play.

While a Derivative is attached, the client state carries
``mode_state["finance_attachments"]``: each attached Derivative's id mapped to
its host Trader's id, for every viewer (attachment is public). The key is
absent while nothing is attached, and it sits beside the block prompt's
``finance_combat`` when both apply.

Each test plays a real match made by the match route, with a scripted bot
seat, and sends the board's requests through ``GameSession.handle_action``.
"""

from __future__ import annotations

import asyncio
import contextlib
import random

from fastapi import BackgroundTasks

from src.engine.types import CardDefinition, CardType, Characteristics, ZoneType
from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.routes.match import create_match
from src.server.session import session_manager

SEED = 20261214
TIMEOUT_S = 60.0


def _card(name: str, card_type: CardType, cost: str, power=None, toughness=None) -> CardDefinition:
    """A card with no text, so playing it does only what its type does."""
    return CardDefinition(
        name=name,
        mana_cost=cost,
        characteristics=Characteristics(types={card_type}, power=power, toughness=toughness, mana_cost=cost),
        domain="FINA",
        text="",
    )


class Scripted:
    """A bot seat that attacks with the listed Traders and does nothing else."""

    def __init__(self, attack=()):
        self.attack = list(attack)

    def choose_play_action(self, state, player_id):
        return {"type": "end_phase"}

    def choose_attackers(self, state, player_id):
        return list(self.attack)

    def choose_blockers(self, state, attacker_ids, player_id):
        return {}

    def choose_response_action(self, state, player_id, top):
        return None

    def choose_discard(self, state, player_id, hand):
        return hand[-1]


async def _new_match():
    random.seed(SEED)
    response = await create_match(
        request=CreateMatchRequest(
            mode="human_vs_bot", game_mode="finance", player_name="Human", ai_difficulty="medium",
        ),
        background_tasks=BackgroundTasks(),
    )
    session = session_manager.get_session(response.match_id)
    session.spectator_delay_ms = 0
    session.game.state.rng_seed = SEED
    return session, response.player_id, response.opponent_id


def _put(session, owner: str, card_def: CardDefinition, zone: ZoneType = ZoneType.BATTLEFIELD):
    obj = session.game.create_object(
        name=card_def.name, owner_id=owner, zone=zone,
        characteristics=card_def.characteristics, card_def=card_def,
    )
    obj.state.summoning_sickness = False
    return obj


def _asked(session, pid: str) -> bool:
    future = session._pending_action_future
    return future is not None and not future.done() and session._pending_player_id == pid


def _my_turn_prompt(session, pid: str) -> bool:
    return _asked(session, pid) and session.game.get_active_player() == pid


async def _until(loop_task, check, what: str) -> None:
    loop = asyncio.get_running_loop()
    deadline = loop.time() + TIMEOUT_S
    while not check():
        if loop_task.done():
            loop_task.result()
            raise AssertionError(f"the game loop ended before {what}")
        assert loop.time() < deadline, f"timed out waiting until {what}"
        await asyncio.sleep(0.005)


def _act(session, human: str, action_type: str, **fields):
    return session.handle_action(PlayerActionRequest(action_type=action_type, player_id=human, **fields))


def _play(setup, body):
    """Run ``body(session, human, bot, loop_task)`` against a live match whose
    first turn is the human's; ``setup`` runs before that turn starts."""

    async def run():
        session, human, bot = await _new_match()
        set_up = asyncio.Event()

        async def loop():
            await session.start_game()
            setup(session, human, bot)
            set_up.set()
            await session.run_until_human_input()

        loop_task = asyncio.ensure_future(loop())
        try:
            await _until(loop_task, set_up.is_set, "the match was set up")
            await body(session, human, bot, loop_task)
        finally:
            if not loop_task.done():
                loop_task.cancel()
                with contextlib.suppress(asyncio.CancelledError):
                    await loop_task

    asyncio.run(run())


def _attachments(session, viewer: str):
    return session.get_client_state(viewer).mode_state.get("finance_attachments")


def test_an_attached_derivative_is_sent_with_its_host_to_both_seats():
    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["trader"] = _put(session, human, _card("Host Desk", CardType.FIN_TRADER, "{1}", 2, 3))
        cards["deriv"] = _put(session, human, _card("Plain Derivative", CardType.FIN_DERIVATIVE, "{1}"), ZoneType.HAND)

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        session.game.state.players[human].mana_crystals_available = 5
        assert _attachments(session, human) is None

        assert await _act(session, human, "FIN_PLAY_CARD", card_id=cards["deriv"].id) == (True, "")
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human was asked again")

        assert cards["deriv"].state.attached_to == cards["trader"].id
        sent = {cards["deriv"].id: cards["trader"].id}
        assert _attachments(session, human) == sent
        assert _attachments(session, bot) == sent

    _play(setup, body)


def test_a_derivative_waiting_on_the_desk_is_not_sent_until_a_trader_takes_it():
    cards: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        cards["deriv"] = _put(session, human, _card("Plain Derivative", CardType.FIN_DERIVATIVE, "{1}"), ZoneType.HAND)
        cards["trader"] = _put(session, human, _card("Late Desk", CardType.FIN_TRADER, "{1}", 2, 3), ZoneType.HAND)

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        session.game.state.players[human].mana_crystals_available = 5
        assert await _act(session, human, "FIN_PLAY_CARD", card_id=cards["deriv"].id) == (True, "")
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human was asked again")

        # No Trader to host it: it waits on the Derivatives Desk, unattached.
        assert session.get_client_state(human).finance_turn_data[f"finance_deriv_desk_{human}"] == [cards["deriv"].id]
        assert _attachments(session, human) is None
        assert _attachments(session, bot) is None

        assert await _act(session, human, "FIN_PLAY_CARD", card_id=cards["trader"].id) == (True, "")
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human was asked again")
        assert _attachments(session, human) == {cards["deriv"].id: cards["trader"].id}

    _play(setup, body)


def test_the_block_prompt_and_the_attachments_are_sent_together():
    cards: dict = {}

    def setup(session, human, bot):
        cards["raider"] = _put(session, bot, _card("Raider", CardType.FIN_TRADER, "{2}", 3, 5))
        cards["wall"] = _put(session, human, _card("Wall", CardType.FIN_TRADER, "{2}", 1, 5))
        cards["deriv"] = _put(session, human, _card("Plain Derivative", CardType.FIN_DERIVATIVE, "{1}"), ZoneType.HAND)
        session.game.turn_manager.set_ai_handler(bot, Scripted(attack=[cards["raider"].id]))

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        session.game.state.players[human].mana_crystals_available = 5
        assert await _act(session, human, "FIN_PLAY_CARD", card_id=cards["deriv"].id) == (True, "")
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human was asked again")
        # Close the market, then end the turn; the bot attacks with Raider.
        assert (await _act(session, human, "FIN_END_TURN"))[0]
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's Settlement")
        assert (await _act(session, human, "FIN_END_TURN"))[0]
        await _until(loop_task, lambda: _asked(session, human) and session.game.get_active_player() == bot,
                     "the human was asked to block")

        for viewer in (human, bot):
            mode_state = session.get_client_state(viewer).mode_state
            assert mode_state["finance_combat"]["attackers"] == [{"attacker_id": cards["raider"].id}]
            assert mode_state["finance_attachments"] == {cards["deriv"].id: cards["wall"].id}

    _play(setup, body)
