"""Client-state breaks a player met, each fixed in the state the server sends.

- The Finance board raised AttributeError whenever a card was on its stack.
- FIN_PLAY_RESPONSE and FIN_PASS_RESPONSE never reached the Finance mode, so
  a human could not answer or pass a response window.
- Finance battlefield cards never carried their art.
- A keyword granted to a Minecraft mob (Fog Roll's Climb) never reached
  ``mc_keywords``.
- Every Depths Vessel showed power 0: power went out only for creatures,
  Minecraft structures and blocks, and Finance traders.
- A game in the COMBAT phase whose combat manager keeps no ``combat_state``
  (Depths' own manager) raised AttributeError.
- No Minecraft player was offered the mulligan: the offer went only to a
  human whose socket was connected when the engine asked, and the page
  connects after /start has run.
"""

from __future__ import annotations

import asyncio

from fastapi import BackgroundTasks

from src.engine import Phase
from src.engine.types import CardType, ZoneType
from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.routes.match import create_match
from src.server.session import session_manager


def _match(game_mode: str):
    async def make():
        response = await create_match(
            request=CreateMatchRequest(mode="human_vs_bot", game_mode=game_mode, player_name="Human"),
            background_tasks=BackgroundTasks(),
        )
        return session_manager.get_session(response.match_id), response.player_id, response.opponent_id

    return asyncio.run(make())


def _put(session, owner, card_def, zone=ZoneType.BATTLEFIELD):
    obj = session.game.create_object(
        name=card_def.name, owner_id=owner, zone=zone,
        characteristics=card_def.characteristics, card_def=card_def,
    )
    obj.state.summoning_sickness = False
    return obj


def _deck_card(session, pid, card_type):
    return next(cd for cd in session.deck_card_defs_by_player[pid] if card_type in cd.characteristics.types)


def test_finance_state_with_a_card_on_the_stack():
    from src.engine.finance_stack import FinanceStackItem

    session, human, bot = _match("finance")
    card = _put(session, bot, _deck_card(session, bot, CardType.FIN_TRADER), ZoneType.STACK)
    session.game.turn_manager.fin_stack.items = [FinanceStackItem(card_id=card.id, controller=bot)]

    stack = session.get_client_state(human).finance_stack

    assert [(item["card_id"], item["name"]) for item in stack] == [(card.id, card.name)]


def test_a_human_can_pass_a_finance_response_window():
    session, human, bot = _match("finance")
    tm = session.game.turn_manager
    tm.fin_turn_state.active_player_id = bot
    tm.fin_turn_state.pending_response_player = human

    async def run():
        # The engine waits on the non-active human, as _poll_response does,
        # and reports the pass through human_action_result, as
        # _response_window does (FIN-4).
        future = asyncio.get_running_loop().create_future()
        session._pending_action_future = future
        session._pending_player_id = human

        async def engine():
            action = await future
            tm.human_action_result = (True, "")
            return action
        reader = asyncio.create_task(engine())
        result = await session.handle_action(PlayerActionRequest(action_type="FIN_PASS_RESPONSE", player_id=human))
        return result, await reader

    (ok, message), received = asyncio.run(run())
    assert (ok, message) == (True, "")
    assert received == {"action_type": "FIN_PASS_RESPONSE"}


def test_finance_battlefield_cards_carry_their_art():
    session, human, _ = _match("finance")
    trader = _put(session, human, _deck_card(session, human, CardType.FIN_TRADER))

    image_url = session._serialize_permanent(trader).image_url

    assert image_url and image_url.startswith("/api/card-art/finance/")


def test_a_granted_minecraft_keyword_reaches_the_client():
    from src.cards.minecraft import MINECRAFT_CARDS
    from src.engine import minecraft as mc

    session, human, _ = _match("minecraft")
    for material in mc.MATERIALS:
        session.game.state.players[human].mc_materials[material] = 9
    session.game.state.active_player = human
    fog_roll = _put(session, human, MINECRAFT_CARDS["Fog Roll"], ZoneType.HAND)
    zombie = _put(session, human, MINECRAFT_CARDS["Zombie"])
    other_zombie = _put(session, human, MINECRAFT_CARDS["Zombie"])
    ok, message, _ = mc.play_card(session.game, human, fog_roll.id, target_id=zombie.id)
    assert ok, message

    assert "climb" in session._serialize_permanent(zombie).mc_keywords
    assert "climb" not in session._serialize_permanent(other_zombie).mc_keywords


def test_a_depths_vessel_shows_its_power():
    from src.cards.depths import DEPTHS_CARDS

    session, human, _ = _match("depths")
    wolf_cub = _put(session, human, DEPTHS_CARDS["U-Boat Wolf-cub"])  # printed 2/1

    assert session._serialize_permanent(wolf_cub).power == 2


def test_combat_phase_with_a_combat_manager_that_keeps_no_combat_state():
    from src.engine.depths_combat import DepthsCombatManager

    session, human, _ = _match("depths")
    session.game.combat_manager = DepthsCombatManager()
    session.game.turn_manager.turn_state.phase = Phase.COMBAT

    assert session.get_client_state(human).combat is None


def test_a_minecraft_human_with_no_socket_is_offered_the_mulligan():
    async def run():
        response = await create_match(
            request=CreateMatchRequest(mode="human_vs_bot", game_mode="minecraft", player_name="Human"),
            background_tasks=BackgroundTasks(),
        )
        session = session_manager.get_session(response.match_id)
        human = response.player_id
        assert human not in session.player_sockets
        starting = asyncio.ensure_future(session.start_game())
        try:
            for _ in range(2000):
                if human in session._pending_mulligan_futures or starting.done():
                    break
                await asyncio.sleep(0.005)
            prompt = session.get_client_state(human).minecraft_mulligan_pending
            assert prompt.get(human, {}).get("mulligan_count") == 0, prompt
            first_hand = list(session.game.state.zones[f"hand_{human}"].objects)

            ok, message = await session.handle_action(
                PlayerActionRequest(action_type="MC_MULLIGAN_DECISION", player_id=human, keep=False))
            assert ok, message
            for _ in range(2000):
                if session._mulligan_state.get(human, {}).get("mulligan_count") == 1:
                    break
                await asyncio.sleep(0.005)
            assert session._mulligan_state[human]["mulligan_count"] == 1
            assert list(session.game.state.zones[f"hand_{human}"].objects) != first_hand

            ok, message = await session.handle_action(
                PlayerActionRequest(action_type="MC_MULLIGAN_DECISION", player_id=human, keep=True))
            assert ok, message
            await asyncio.wait_for(starting, timeout=10)
        finally:
            if not starting.done():
                starting.cancel()

    asyncio.run(run())
