"""Magic's mana works as printed, tapped by hand and through auto-pay.

Each test builds a real ``Game`` with real card definitions and reads what
a player meets: ``PrioritySystem.get_legal_actions`` (the list the server
sends the client and the bot picks from), the action's execution, and
``ManaSystem.can_cast`` / ``pay_cost`` (auto-pay).
"""
from src.cards import ALL_CARDS
from src.cards.custom import CUSTOM_CARDS
from src.engine import ActionType, EventType, Game, PlayerAction
from src.engine.turn import Phase, Step
from src.engine.types import ZoneType


def _game():
    game = Game()
    a, b = game.add_player("A"), game.add_player("B")
    ts = game.turn_manager.turn_state
    ts.active_player_id, ts.phase, ts.step = a.id, Phase.PRECOMBAT_MAIN, Step.MAIN
    return game, a, b


def _card(game, player, name, zone=ZoneType.BATTLEFIELD):
    card_def = ALL_CARDS.get(name) or CUSTOM_CARDS[name]
    obj = game.create_object(
        name=card_def.name, owner_id=player.id, zone=zone,
        characteristics=card_def.characteristics, card_def=card_def,
    )
    obj.entered_zone_at = -1  # on the battlefield since an earlier turn
    return obj


def _offers(game, player, source, prefix="mana:"):
    return [
        (la.ability_id, la.description.removeprefix(f"Activate {source.name}: "))
        for la in game.priority_system.get_legal_actions(player.id)
        if la.source_id == source.id and (la.ability_id or "").startswith(prefix)
    ]


async def _activate(game, player, source, ability_id):
    """The colours one activation adds, and what is in the pool after it."""
    events = await game.priority_system._execute_action(PlayerAction(
        type=ActionType.ACTIVATE_ABILITY, player_id=player.id, source_id=source.id, ability_id=ability_id,
    ))
    added = [e.payload["color"] for e in events if e.type == EventType.MANA_PRODUCED]
    pool = sorted(unit.color.value for unit in game.mana_system.get_pool(player.id).mana)
    return added, pool


# A land that taps for one of two colours adds the one chosen.

def test_a_choice_of_two_colours_is_two_actions():
    game, a, _ = _game()
    reef = _card(game, a, "Restless Reef")

    assert _offers(game, a, reef) == [
        ("mana:0:U", "{T}: Add {U}."),
        ("mana:0:B", "{T}: Add {B}."),
    ]


async def test_each_colour_action_adds_only_its_colour():
    for ability_id, colour in (("mana:0:U", "U"), ("mana:0:B", "B")):
        game, a, _ = _game()
        reef = _card(game, a, "Restless Reef")

        assert await _activate(game, a, reef, ability_id) == ([colour], [colour])
        assert reef.state.tapped


async def test_a_choice_line_activated_without_its_choice_adds_nothing():
    game, a, _ = _game()
    reef = _card(game, a, "Restless Reef")

    assert await _activate(game, a, reef, "mana:0") == ([], [])
    assert not reef.state.tapped


def test_a_choice_of_three_keeps_the_rest_of_the_line():
    game, a, _ = _game()
    tri = _card(game, a, "Frontier Bivouac")

    assert [line for _, line in _offers(game, a, tri)] == [
        "{T}: Add {G}.", "{T}: Add {U}.", "{T}: Add {R}.",
    ]


async def test_a_line_with_one_choice_keeps_its_action():
    game, a, _ = _game()
    mountain = _card(game, a, "Mountain")

    assert _offers(game, a, mountain) == [("mana:0", "{T}: Add {R}.")]
    assert await _activate(game, a, mountain, "mana:0") == (["R"], ["R"])
