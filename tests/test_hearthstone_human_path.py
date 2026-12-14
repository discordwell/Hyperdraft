"""A person's Hearthstone move, through the server, gets the engine's answer.

Each test plays a real human-vs-bot match made by the match route, waits for
the human's turn, places the cards it needs and submits a move.

Regression tests (each failed at 360f486bf): the human path dropped the
target the request named and cast Fireball at nothing; it had no Secret branch,
so a Secret stayed in the hand; and every move answered "Action accepted",
whatever the engine did.
"""

from __future__ import annotations

import asyncio
import copy

from src.cards.hearthstone import classic, hunter
from src.engine.types import CardType, ZoneType
from src.server.models import PlayerActionRequest
from src.server.routes.match import submit_action

from tests.server.test_mode_loop import new_match, put_on_battlefield, wait_for_human_turn


async def _human_turn():
    """A match at the human's first turn, the loop task still running."""
    session, human, bot = await new_match("hearthstone")

    async def play():
        await session.start_game()
        await session.run_until_human_input()

    loop_task = asyncio.ensure_future(play())
    await wait_for_human_turn(session, human, loop_task)
    return session, human, bot, loop_task


def _in_hand(session, owner, card_def):
    return session.game.create_object(
        name=card_def.name, owner_id=owner, zone=ZoneType.HAND,
        characteristics=copy.deepcopy(card_def.characteristics), card_def=card_def,
    )


def _hand(session, pid):
    return list(session.game.state.zones[f"hand_{pid}"].objects)


def _run(test):
    async def run():
        session, human, bot, loop_task = await _human_turn()
        try:
            await test(session, human, bot)
        finally:
            loop_task.cancel()

    asyncio.run(run())


def test_a_human_fireball_on_a_minion_deals_6():
    async def test(session, human, bot):
        yeti = put_on_battlefield(session, bot, classic.CHILLWIND_YETI)
        fireball = _in_hand(session, human, classic.FIREBALL)
        player = session.game.state.players[human]
        player.mana_crystals_available = 4

        ok, message = await session.handle_action(PlayerActionRequest(
            action_type="HS_PLAY_CARD", player_id=human, card_id=fireball.id, targets=[[yeti.id]]))

        assert ok, message
        assert yeti.zone == ZoneType.GRAVEYARD, (yeti.zone, yeti.state.damage)
        assert player.mana_crystals_available == 0
        assert fireball.zone == ZoneType.GRAVEYARD

    _run(test)


def test_a_human_fireball_with_no_target_is_refused_and_costs_nothing():
    async def test(session, human, bot):
        fireball = _in_hand(session, human, classic.FIREBALL)
        player = session.game.state.players[human]
        player.mana_crystals_available = 4
        hand = _hand(session, human)

        answer = await session.handle_action(PlayerActionRequest(
            action_type="HS_PLAY_CARD", player_id=human, card_id=fireball.id))

        assert answer == (False, "Choose a target")
        assert player.mana_crystals_available == 4
        assert _hand(session, human) == hand

    _run(test)


def test_a_humans_explosive_trap_goes_live():
    async def run():
        session, human, bot, loop_task = await _human_turn()
        try:
            trap = _in_hand(session, human, hunter.EXPLOSIVE_TRAP)
            player = session.game.state.players[human]
            player.mana_crystals_available = 2

            ok, message = await session.handle_action(PlayerActionRequest(
                action_type="HS_PLAY_CARD", player_id=human, card_id=trap.id))

            assert ok, message
            assert trap.zone == ZoneType.BATTLEFIELD
            assert player.mana_crystals_available == 0
        finally:
            loop_task.cancel()

        # The bot's turn, driven directly: a medium bot's own attack is not certain.
        state = session.game.state
        state.active_player = bot
        session.game.turn_manager.hs_turn_state.active_player_id = bot
        bot_player = state.players[bot]
        bot_player.armor = 0
        life = bot_player.life
        attacker = put_on_battlefield(session, bot, classic.CHILLWIND_YETI)
        bystander = put_on_battlefield(session, bot, classic.CHILLWIND_YETI)

        adapter = session.game.turn_manager.hearthstone_ai_handler
        await adapter._execute_attack(attacker.id, state.players[human].hero_id, session.game)

        assert trap.zone == ZoneType.GRAVEYARD
        assert bot_player.life == life - 2
        assert bystander.state.damage == 2
        assert attacker.state.damage == 2

    asyncio.run(run())


def test_attacking_past_a_taunt_is_refused_with_its_reason():
    async def test(session, human, bot):
        put_on_battlefield(session, bot, classic.SEN_JIN_SHIELDMASTA)
        attacker = put_on_battlefield(session, human, classic.CHILLWIND_YETI)
        bot_player = session.game.state.players[bot]
        life, armor = bot_player.life, bot_player.armor

        response = await submit_action(session.id, PlayerActionRequest(
            action_type="HS_ATTACK", player_id=human, source_id=attacker.id, targets=[[bot_player.hero_id]]))

        assert response.success is False
        assert response.message == "Attack a Taunt minion first"
        assert (bot_player.life, bot_player.armor) == (life, armor)
        assert attacker.state.attacks_this_turn == 0
        assert attacker.state.damage == 0

    _run(test)


def test_a_refused_play_says_why():
    async def test(session, human, bot):
        player = session.game.state.players[human]
        yeti = _in_hand(session, human, classic.CHILLWIND_YETI)
        player.mana_crystals_available = 3
        hand = _hand(session, human)

        response = await submit_action(session.id, PlayerActionRequest(
            action_type="HS_PLAY_CARD", player_id=human, card_id=yeti.id))

        assert (response.success, response.message) == (False, "Needs 4 mana")
        assert player.mana_crystals_available == 3
        assert _hand(session, human) == hand

        battlefield = session.game.state.zones["battlefield"]
        mine = [oid for oid in battlefield.objects
                if session.game.state.objects[oid].controller == human
                and CardType.MINION in session.game.state.objects[oid].characteristics.types]
        for _ in range(7 - len(mine)):
            put_on_battlefield(session, human, classic.CHILLWIND_YETI)
        player.mana_crystals_available = 10
        board = list(battlefield.objects)

        response = await submit_action(session.id, PlayerActionRequest(
            action_type="HS_PLAY_CARD", player_id=human, card_id=yeti.id))

        assert (response.success, response.message) == (False, "Your board is full")
        assert player.mana_crystals_available == 10
        assert _hand(session, human) == hand
        assert list(battlefield.objects) == board

    _run(test)
