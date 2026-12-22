"""'Add one mana of any color' and 'two mana in any combination of colors'.

Such an ability has no literal {W/U/B/R/G/C} symbol, so the engine offers it
once per colour it can add, and each action adds the colour it names (MTG-17,
wave 3). The colorless fallback this file once tested is gone.
"""
import os
import sys
import asyncio

_HERE = os.path.dirname(os.path.abspath(__file__))
_PROJECT_ROOT = os.path.dirname(_HERE)
if _PROJECT_ROOT not in sys.path:
    sys.path.insert(0, _PROJECT_ROOT)

from src.engine import (
    Game, Event, EventType, ZoneType, CardType, Color, CardDefinition,
    Characteristics,
)
from src.engine.priority import ActionType, PlayerAction
from src.engine.turn import Phase
from src.engine.mana import ManaType


def _spawn(game, player, card_def):
    obj = game.create_object(
        name=card_def.name,
        owner_id=player.id,
        zone=ZoneType.HAND,
        characteristics=card_def.characteristics,
        card_def=None,
    )
    obj.card_def = card_def
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': obj.id,
            'from_zone': f'hand_{player.id}',
            'to_zone': 'battlefield',
            'to_zone_type': ZoneType.BATTLEFIELD,
        },
    ))
    return obj


def _game_with_land(name, text):
    game = Game()
    p1 = game.add_player("Alice")
    game.add_player("Bob")
    game.turn_manager.turn_state.active_player_id = p1.id
    game.turn_manager.turn_state.phase = Phase.PRECOMBAT_MAIN
    land_def = CardDefinition(
        name=name, mana_cost="",
        characteristics=Characteristics(
            types={CardType.LAND}, subtypes={"Land"},
            colors=set(), mana_cost="",
        ),
        text=text,
    )
    land = _spawn(game, p1, land_def)
    land.state.summoning_sickness = False
    return game, p1, land


def _mana_action_ids(game, player, land):
    return [a.ability_id for a in game.priority_system.get_legal_actions(player.id)
            if a.ability_id and a.ability_id.startswith("mana:") and a.source_id == land.id]


async def _tap(game, player, land, ability_id):
    land.state.tapped = False
    return await game.priority_system._handle_activate_ability(PlayerAction(
        type=ActionType.ACTIVATE_ABILITY,
        player_id=player.id, source_id=land.id,
        ability_id=ability_id,
    ))


def test_add_one_mana_of_any_color_is_one_action_per_colour():
    async def _run():
        game, p1, land = _game_with_land("Mox of Many Colors", "{T}: Add one mana of any color.")

        assert _mana_action_ids(game, p1, land) == [f"mana:0:{c}" for c in "WUBRG"]
        for colour in "WUBRG":
            events = await _tap(game, p1, land, f"mana:0:{colour}")
            assert EventType.TAP in [e.type for e in events]
            mana = [(e.payload['color'], e.payload['amount'])
                    for e in events if e.type == EventType.MANA_PRODUCED]
            assert mana == [(colour, 1)]
            assert game.mana_system.get_pool(p1.id).get_count(ManaType(colour)) == 1
        print("PASS: add-one-mana-of-any-color is one action per colour")

    asyncio.get_event_loop().run_until_complete(_run())


def test_add_two_in_any_combination_is_one_action_per_pair():
    async def _run():
        game, p1, land = _game_with_land("Big Mana", "{T}: Add two mana in any combination of colors.")

        ids = _mana_action_ids(game, p1, land)
        assert len(ids) == 15, ids  # every pair of the five colours, a colour twice included
        events = await _tap(game, p1, land, "mana:0:RG")
        mana = [(e.payload['color'], e.payload['amount'])
                for e in events if e.type == EventType.MANA_PRODUCED]
        assert mana == [("R", 1), ("G", 1)]
        pool = game.mana_system.get_pool(p1.id)
        assert (pool.get_count(ManaType.RED), pool.get_count(ManaType.GREEN)) == (1, 1)
        print("PASS: add-two-in-any-combination is one action per pair")

    asyncio.get_event_loop().run_until_complete(_run())


def test_explicit_colors_still_work():
    """Sanity: existing "{T}: Add {R}" path is unchanged."""
    async def _run():
        game = Game()
        p1 = game.add_player("Alice")
        p2 = game.add_player("Bob")
        game.turn_manager.turn_state.active_player_id = p1.id
        game.turn_manager.turn_state.phase = Phase.PRECOMBAT_MAIN

        land_def = CardDefinition(
            name="Mountain", mana_cost="",
            characteristics=Characteristics(
                types={CardType.LAND}, subtypes={"Mountain"},
                colors=set(), mana_cost="",
            ),
            text="{T}: Add {R}.",
        )
        land = _spawn(game, p1, land_def)
        land.state.summoning_sickness = False

        actions = game.priority_system.get_legal_actions(p1.id)
        mana_actions = [a for a in actions if a.ability_id and a.ability_id.startswith("mana:") and a.source_id == land.id]
        assert mana_actions
        action = PlayerAction(
            type=ActionType.ACTIVATE_ABILITY,
            player_id=p1.id, source_id=land.id,
            ability_id=mana_actions[0].ability_id,
        )
        events = await game.priority_system._handle_activate_ability(action)
        mana_events = [e for e in events if e.type == EventType.MANA_PRODUCED]
        assert mana_events
        assert mana_events[0].payload['color'] == ManaType.RED.value, f"expected RED, got {mana_events[0].payload['color']}"
        print("PASS: explicit color mana ability still works")

    asyncio.get_event_loop().run_until_complete(_run())


if __name__ == "__main__":
    test_add_one_mana_of_any_color_is_one_action_per_colour()
    test_add_two_in_any_combination_is_one_action_per_pair()
    test_explicit_colors_still_work()
    print("\nAll any-color mana tests passed!")
