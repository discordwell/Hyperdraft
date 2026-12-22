"""A person's block reaches the engine in the shape the board sends.

The Finance board declares blocks as a list of ``{attacker_id, blocker_id}``
(``useFinanceGame.declareBlockers``), which is how
``PlayerActionRequest.blockers`` is typed. The server read the field only when
it was a dict, so every block a person declared became "no blocks" and the
attacker hit the Capital Reserve. The test plays a real match made by the
match route. The bot seat is scripted to attack with one Trader; when the
engine asks the person to block, the test sends the board's request.
"""

from __future__ import annotations

import asyncio
import random

from fastapi import BackgroundTasks

from src.engine.types import CardDefinition, CardType, Characteristics, ZoneType
from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.routes.match import create_match
from src.server.session import session_manager

SEED = 20261213
TIMEOUT_S = 60.0


def _trader(name: str, power: int, toughness: int) -> CardDefinition:
    """A Trader with no text, so its power and toughness are printed."""
    return CardDefinition(
        name=name,
        mana_cost="{2}",
        characteristics=Characteristics(
            types={CardType.FIN_TRADER}, power=power, toughness=toughness, mana_cost="{2}",
        ),
        domain="FINA",
        text="",
    )


class AttackWith:
    """A bot seat that plays nothing and attacks with one Trader."""

    def __init__(self, attacker_id: str) -> None:
        self.attacker_id = attacker_id

    def choose_play_action(self, state, player_id):
        return {"type": "end_phase"}

    def choose_attackers(self, state, player_id):
        return [self.attacker_id]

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


def _put(session, owner: str, card_def: CardDefinition):
    obj = session.game.create_object(
        name=card_def.name, owner_id=owner, zone=ZoneType.BATTLEFIELD,
        characteristics=card_def.characteristics, card_def=card_def,
    )
    obj.state.summoning_sickness = False
    return obj


def test_a_block_sent_as_the_board_sends_it_stops_the_attacker():
    async def run():
        session, human, bot = await _new_match()
        board: dict = {}

        async def play():
            await session.start_game()
            board["raider"] = _put(session, bot, _trader("Raider", 3, 5))
            board["wall"] = _put(session, human, _trader("Wall", 1, 5))
            session.game.turn_manager.set_ai_handler(bot, AttackWith(board["raider"].id))
            await session.run_until_human_input()

        loop_task = asyncio.ensure_future(play())
        loop = asyncio.get_running_loop()
        deadline = loop.time() + TIMEOUT_S
        try:
            while True:
                if loop_task.done():
                    loop_task.result()
                    raise AssertionError("the game loop ended before the human was asked to block")
                assert loop.time() < deadline, "the human was never asked to block"
                future = session._pending_action_future
                if future is None or future.done() or session._pending_player_id != human:
                    await asyncio.sleep(0.005)
                    continue
                if session.game.get_active_player() == human:
                    ok, message = await session.handle_action(
                        PlayerActionRequest(action_type="FIN_END_TURN", player_id=human))
                    assert ok, message
                    continue
                # The bot's Trading Session asks the defender to block.
                assert session.game.turn_manager.fin_turn_state.attackers_declared == [board["raider"].id]
                life_before = session.game.state.players[human].life
                ok, message = await session.handle_action(PlayerActionRequest(
                    action_type="FIN_DECLARE_BLOCKERS", player_id=human,
                    blockers=[{"attacker_id": board["raider"].id, "blocker_id": board["wall"].id}],
                ))
                assert ok, message
                break

            assert session.game.state.players[human].life == life_before
            assert board["wall"].state.damage == 3
            assert board["raider"].state.damage == 1
        finally:
            if not loop_task.done():
                loop_task.cancel()

    asyncio.run(run())
