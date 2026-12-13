"""The MTG legal-action list offers only what the rules allow.

Each test builds a real ``Game`` and reads ``PrioritySystem.get_legal_actions``,
the list the server sends the client and the AI picks from.
"""
import pytest

from src.cards import ALL_CARDS
from src.cards.custom import CUSTOM_CARDS
from src.engine import ActionType, Event, EventType, Game, PlayerAction, make_land
from src.engine.targeting import TargetingSystem
from src.engine.turn import Phase, Step
from src.engine.types import ZoneType


def _game():
    game = Game()
    return game, game.add_player("A"), game.add_player("B")


def _turn(game, active, phase, step):
    ts = game.turn_manager.turn_state
    ts.active_player_id, ts.phase, ts.step = active.id, phase, step


def _card(game, player, name, zone, card_def=None):
    card_def = card_def or ALL_CARDS.get(name) or CUSTOM_CARDS[name]
    obj = game.create_object(
        name=card_def.name, owner_id=player.id, zone=zone,
        characteristics=card_def.characteristics, card_def=card_def,
    )
    obj.entered_zone_at = -1  # on the battlefield since an earlier turn
    return obj


def _offers_cast(game, player, card):
    return any(
        la.type == ActionType.CAST_SPELL and la.card_id == card.id
        for la in game.priority_system.get_legal_actions(player.id)
    )


def _mana_lines(game, player, source):
    prefix = f"Activate {source.name}: "
    return [
        la.description.removeprefix(prefix)
        for la in game.priority_system.get_legal_actions(player.id)
        if la.source_id == source.id and (la.ability_id or "").startswith("mana:")
    ]


def _to_graveyard(game, obj):
    game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": obj.id, "from_zone_type": obj.zone, "to_zone_type": ZoneType.GRAVEYARD,
    }))


def test_card_in_hand_offers_only_its_hand_abilities():
    game, a, _ = _game()
    _turn(game, a, Phase.PRECOMBAT_MAIN, Step.MAIN)
    for _ in range(7):
        _card(game, a, "Mountain", ZoneType.BATTLEFIELD)
    hand = [
        _card(game, a, name, ZoneType.HAND)
        for name in ("Zhao, the Moon Slayer", "Demolition Field", "Evolving Wilds", "Marauding Mako")
    ]
    hand_ids = {card.id for card in hand}

    offered = [
        (la.type, la.description)
        for la in game.priority_system.get_legal_actions(a.id)
        if la.source_id in hand_ids
    ]

    assert offered == [(ActionType.CYCLE_CARD, "Cycle Marauding Mako for {2}")]


def test_land_in_graveyard_does_not_tap_for_mana():
    game, a, _ = _game()
    field = _card(game, a, "Demolition Field", ZoneType.GRAVEYARD)

    assert _mana_lines(game, a, field) == []


def test_dead_permanents_offer_only_their_graveyard_abilities():
    game, a, _ = _game()
    _turn(game, a, Phase.PRECOMBAT_MAIN, Step.MAIN)
    for basic in ["Mountain"] * 3 + ["Forest"] * 4 + ["Swamp"] * 2:
        _card(game, a, basic, ZoneType.BATTLEFIELD)
    dead = [
        _card(game, a, name, ZoneType.BATTLEFIELD)
        for name in ("Zhao, the Moon Slayer", "Demolition Field", "Afterburner Expert",
                     "Reassembling Skeleton")
    ]
    for card in dead:
        _to_graveyard(game, card)
    dead_ids = {card.id for card in dead}

    offered = [
        la.description for la in game.priority_system.get_legal_actions(a.id)
        if la.source_id in dead_ids
    ]

    assert offered == [
        "Activate Reassembling Skeleton: Return this card from your graveyard to the battlefield tapped"
    ]


async def test_flash_card_is_cast_in_the_opponents_end_step():
    game, a, b = _game()
    _turn(game, b, Phase.ENDING, Step.END_STEP)
    for _ in range(4):
        _card(game, a, "Plains", ZoneType.BATTLEFIELD)
    iceberg = _card(game, a, "Aang's Iceberg", ZoneType.HAND)
    judgment = _card(game, a, "Day of Judgment", ZoneType.HAND)

    assert _offers_cast(game, a, iceberg)
    assert not _offers_cast(game, a, judgment)

    await game.priority_system._execute_action(
        PlayerAction(type=ActionType.CAST_SPELL, player_id=a.id, card_id=iceberg.id)
    )
    assert iceberg.zone == ZoneType.STACK


def test_removal_is_offered_only_with_something_to_target():
    game, a, b = _game()
    _turn(game, a, Phase.PRECOMBAT_MAIN, Step.MAIN)
    for _ in range(2):
        _card(game, a, "Plains", ZoneType.BATTLEFIELD)
    get_lost = _card(game, a, "Get Lost", ZoneType.HAND)

    assert not _offers_cast(game, a, get_lost)

    _card(game, b, "Hired Claw", ZoneType.BATTLEFIELD)
    assert _offers_cast(game, a, get_lost)


async def test_counterspell_is_offered_only_with_a_spell_to_target():
    game, a, b = _game()
    _turn(game, b, Phase.PRECOMBAT_MAIN, Step.MAIN)
    _card(game, a, "Plains", ZoneType.BATTLEFIELD)
    _card(game, a, "Island", ZoneType.BATTLEFIELD)
    no_more_lies = _card(game, a, "No More Lies", ZoneType.HAND)

    assert not _offers_cast(game, a, no_more_lies)

    _card(game, b, "Mountain", ZoneType.BATTLEFIELD)
    claw = _card(game, b, "Hired Claw", ZoneType.HAND)
    await game.priority_system._execute_action(
        PlayerAction(type=ActionType.CAST_SPELL, player_id=b.id, card_id=claw.id)
    )
    assert claw.zone == ZoneType.STACK
    assert _offers_cast(game, a, no_more_lies)

    # The spell is its only legal target; no player is one.
    requirement = no_more_lies.card_def.target_requirements[0]
    targets = TargetingSystem(game.state).get_legal_targets(requirement, no_more_lies, a.id)
    assert targets == [claw.id]


@pytest.mark.parametrize("basic", ["Plains", "Island"])
def test_floodfarm_verge_offers_blue_only_with_a_plains_or_an_island(basic):
    game, a, _ = _game()
    _card(game, a, "Mountain", ZoneType.BATTLEFIELD)
    verge = _card(game, a, "Floodfarm Verge", ZoneType.BATTLEFIELD)
    blue = "{T}: Add {U}. Activate only if you control a Plains or an Island."

    assert _mana_lines(game, a, verge) == ["{T}: Add {W}."]

    _card(game, a, basic, ZoneType.BATTLEFIELD)
    assert _mana_lines(game, a, verge) == ["{T}: Add {W}.", blue]


def test_mana_needing_a_card_in_the_graveyard():
    game, a, _ = _game()
    dignitary = _card(game, a, "Lys Alana Dignitary", ZoneType.BATTLEFIELD)

    assert _mana_lines(game, a, dignitary) == []

    _card(game, a, "Lys Alana Dignitary", ZoneType.GRAVEYARD)
    assert _mana_lines(game, a, dignitary) == [
        "{T}: Add {G}{G}. Activate only if there is an Elf card in your graveyard."
    ]


def test_mana_needing_a_count_of_untapped_creatures():
    game, a, _ = _game()
    druids = [_card(game, a, "FBM::Heritage Druid", ZoneType.BATTLEFIELD) for _ in range(3)]

    assert len(_mana_lines(game, a, druids[0])) == 1

    druids[2].state.tapped = True
    assert _mana_lines(game, a, druids[0]) == []


def test_mana_condition_the_engine_cannot_read_is_not_offered():
    game, a, _ = _game()
    grove = make_land(
        name="Unread Grove",
        text="{T}: Add {G}.\n{T}: Add {U}. Activate only if you control a creature with flying.",
    )
    land = _card(game, a, grove.name, ZoneType.BATTLEFIELD, card_def=grove)

    assert _mana_lines(game, a, land) == ["{T}: Add {G}."]


def test_tap_ability_that_adds_no_mana_is_not_a_mana_ability():
    game, a, _ = _game()
    roads = _card(game, a, "Country Roads", ZoneType.BATTLEFIELD)

    assert _mana_lines(game, a, roads) == ["{T}: Add {W}."]
