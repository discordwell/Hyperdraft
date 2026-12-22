"""What each viewer of a Hearthstone match is sent about secrets, weapons and heroes.

A secret is hidden from everyone but its owner: the other seat and a spectator
get only a count per seat, in ``mode_state["seats"]``, until it fires and moves
to the graveyard. A weapon is public. Each seat's hero name and class go to
every viewer. The matches are made by the match route; cards reach the
battlefield by a ``ZONE_CHANGE`` from the hand, as the bot's play path does.
"""

from __future__ import annotations

import asyncio

from src.cards.hearthstone import classic, hunter
from src.engine.types import CardType, Event, EventType, ZoneType
from tests.server.test_mode_loop import new_match


def _from_hand_to_battlefield(session, owner, card_def):
    obj = session.game.create_object(
        name=card_def.name, owner_id=owner, zone=ZoneType.HAND,
        characteristics=card_def.characteristics, card_def=card_def,
    )
    session.game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={"object_id": obj.id, "from_zone": f"hand_{owner}", "from_zone_type": ZoneType.HAND,
                 "to_zone": "battlefield", "to_zone_type": ZoneType.BATTLEFIELD},
        source=obj.id,
    ))
    return obj


def _seats(state):
    return state.mode_state["seats"]


def test_an_opponents_secrets_reach_no_other_viewer():
    async def run():
        session, human, bot = await new_match("hearthstone")
        secrets = [_from_hand_to_battlefield(session, bot, card)
                   for card in (hunter.EXPLOSIVE_TRAP, hunter.FREEZING_TRAP)]

        for viewer in (human, None):
            state = session.get_client_state(viewer)
            assert not [c.name for c in state.battlefield if "SECRET" in c.types]
            dump = state.model_dump_json()
            for secret in secrets:
                for hidden in (secret.id, secret.name, secret.card_def.text):
                    assert hidden not in dump, (viewer, hidden)
            assert _seats(state)[bot]["secrets"] == 2
            assert _seats(state)[human]["secrets"] == 0

        own = session.get_client_state(bot)
        assert sorted(c.name for c in own.battlefield if "SECRET" in c.types) == [
            "Explosive Trap", "Freezing Trap"]
        assert _seats(own)[bot]["secrets"] == 2

    asyncio.run(run())


def test_a_fired_secret_is_revealed_and_leaves_the_count():
    async def run():
        session, human, bot = await new_match("hearthstone")
        game = session.game
        trap = _from_hand_to_battlefield(session, bot, hunter.EXPLOSIVE_TRAP)
        raptor = _from_hand_to_battlefield(session, human, classic.BLOODFEN_RAPTOR)
        raptor.state.summoning_sickness = False
        game.state.active_player = human
        game.turn_manager.hs_turn_state.active_player_id = human

        await game.combat_manager.declare_attack(raptor.id, game.state.players[bot].hero_id)

        for viewer in (human, bot):
            state = session.get_client_state(viewer)
            assert trap.id in [c.id for c in state.graveyard[bot]], viewer
            assert _seats(state)[bot]["secrets"] == 0

    asyncio.run(run())


def test_each_seat_names_its_hero_and_class():
    async def run():
        for fields in ({}, {"variant": "riftclash", "hero_class": "Cryomancer"}):
            session, human, bot = await new_match("hearthstone", **fields)
            players = session.game.state.players
            for viewer in (human, bot, None):
                seats = _seats(session.get_client_state(viewer))
                assert set(seats) == {human, bot}
                for pid in (human, bot):
                    hero = session.game.state.objects[players[pid].hero_id]
                    assert seats[pid]["hero_name"] == hero.name
                    assert seats[pid]["hero_class"] == next(iter(hero.characteristics.subtypes))
            if fields:
                assert seats[human]["hero_class"] == "Cryomancer"

    asyncio.run(run())


def test_each_weapon_is_named_on_its_seat():
    async def run():
        session, human, bot = await new_match("hearthstone")
        before = _seats(session.get_client_state(human))
        assert before[human]["weapon_id"] is None and before[bot]["weapon_id"] is None

        axe = _from_hand_to_battlefield(session, bot, classic.FIERY_WAR_AXE)
        assert CardType.WEAPON in axe.characteristics.types
        for viewer in (human, bot, None):
            state = session.get_client_state(viewer)
            assert _seats(state)[bot]["weapon_id"] == axe.id
            assert _seats(state)[human]["weapon_id"] is None
            assert axe.id in [c.id for c in state.battlefield]
            assert (state.players[bot].weapon_attack, state.players[bot].weapon_durability) == (3, 2)

    asyncio.run(run())
