"""The MTG legal-action list offers only what the rules allow.

Each test builds a real ``Game`` and reads ``PrioritySystem.get_legal_actions``,
the list the server sends the client and the AI picks from.
"""
import pytest

from src.cards import ALL_CARDS
from src.cards.custom import CUSTOM_CARDS
from src.engine import (
    ActionType, Event, EventType, Game, PlayerAction, make_artifact, make_creature, make_land,
)
from src.engine.targeting import TargetingSystem
from src.engine.turn import Phase, Step
from src.engine.types import CardType, ZoneType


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


async def _produce(game, player, source, line):
    """Activate the text mana ability ``line`` of ``source``; the colors it adds."""
    action = next(
        la for la in game.priority_system.get_legal_actions(player.id)
        if la.source_id == source.id and la.description == f"Activate {source.name}: {line}"
    )
    events = await game.priority_system._execute_action(PlayerAction(
        type=action.type, player_id=player.id, source_id=source.id, ability_id=action.ability_id,
    ))
    return [e.payload["color"] for e in events if e.type == EventType.MANA_PRODUCED]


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
        text=(
            "{T}: Add {G}.\n{T}: Add {U}. Activate only if a source you controlled "
            "dealt damage to an opponent this turn."
        ),
    )
    land = _card(game, a, grove.name, ZoneType.BATTLEFIELD, card_def=grove)

    assert _mana_lines(game, a, land) == ["{T}: Add {G}."]


def test_tap_ability_that_adds_no_mana_is_not_a_mana_ability():
    game, a, _ = _game()
    roads = _card(game, a, "Country Roads", ZoneType.BATTLEFIELD)

    assert _mana_lines(game, a, roads) == ["{T}: Add {W}."]


def _creature(name, power=2, *, types=(), subtypes=(), supertypes=(), keyword=None):
    card_def = make_creature(
        name=name, power=power, toughness=2,
        types=set(types), subtypes=set(subtypes), supertypes=set(supertypes),
    )
    if keyword:
        card_def.characteristics.abilities = [{"keyword": keyword}]
    return card_def


@pytest.mark.parametrize("clause, fits, misses, counters", [
    ("a legendary creature", _creature("Hero", supertypes={"Legendary"}), _creature("Bear"), {}),
    ("an artifact creature", _creature("Golem", types={CardType.ARTIFACT}), _creature("Bear"), {}),
    ("a Z-Fighter", _creature("Krillin", subtypes={"Z-Fighter"}), _creature("Raditz", subtypes={"Saiyan"}), {}),
    ("a creature with power 4 or greater", _creature("Giant", power=4), _creature("Ogre", power=3), {}),
    ("a creature with flying", _creature("Roc", keyword="flying"), _creature("Bear"), {}),
    ("a creature with a +1/+1 counter on it", _creature("Hydra"), _creature("Bear"), {"+1/+1": 1}),
], ids=["legendary", "artifact-creature", "hyphenated-subtype", "power", "keyword", "counter"])
def test_mana_condition_reads_the_noun_phrase(clause, fits, misses, counters):
    game, a, _ = _game()
    grove = make_land(name="Clause Grove", text=f"{{T}}: Add {{C}}.\n{{T}}: Add {{G}}. Activate only if you control {clause}.")
    land = _card(game, a, grove.name, ZoneType.BATTLEFIELD, card_def=grove)
    _card(game, a, misses.name, ZoneType.BATTLEFIELD, card_def=misses)

    assert _mana_lines(game, a, land) == ["{T}: Add {C}."]

    _card(game, a, fits.name, ZoneType.BATTLEFIELD, card_def=fits).state.counters.update(counters)
    assert _mana_lines(game, a, land) == [
        "{T}: Add {C}.", f"{{T}}: Add {{G}}. Activate only if you control {clause}."
    ]


async def test_each_ability_on_a_shared_line_is_offered_on_its_own():
    game, a, _ = _game()
    island = make_land(
        name="Crowded Island",
        text="{T}: Add {C}. {T}: Add {G} or {W}. Activate only if you control a Warrior.",
    )
    land = _card(game, a, island.name, ZoneType.BATTLEFIELD, card_def=island)

    assert _mana_lines(game, a, land) == ["{T}: Add {C}."]
    assert await _produce(game, a, land, "{T}: Add {C}.") == ["C"]


async def test_a_clause_on_a_later_ability_leaves_the_mana_alone():
    game, a, _ = _game()
    lab = make_land(
        name="Busy Lab",
        text="{T}: Add {C}{C}. {2}, {T}: Draw a card. Activate only if you control a Scientist.",
    )
    land = _card(game, a, lab.name, ZoneType.BATTLEFIELD, card_def=lab)

    assert _mana_lines(game, a, land) == ["{T}: Add {C}{C}."]
    assert await _produce(game, a, land, "{T}: Add {C}{C}.") == ["C", "C"]


def test_a_quoted_ability_is_the_cards_own_only_when_it_is_a_grantee():
    game, a, _ = _game()
    shrine = make_artifact(name="Food Shrine", text='Foods you control have "{T}: Add {G}."')
    artifact = _card(game, a, shrine.name, ZoneType.BATTLEFIELD, card_def=shrine)
    druid_def = make_creature(
        name="Grove Druid", power=1, toughness=1,
        text='Creatures you control have "{T}: Add one mana of any color."',
    )
    druid = _card(game, a, druid_def.name, ZoneType.BATTLEFIELD, card_def=druid_def)

    assert _mana_lines(game, a, artifact) == []
    assert _mana_lines(game, a, druid) == [f"{{T}}: Add {{{c}}}." for c in "WUBRG"]


def test_a_station_ability_needs_its_charge_counters():
    game, a, _ = _game()
    planet = make_land(
        name="Charged Planet",
        text=(
            "{T}: Add {G}.\nStation (Tap another creature you control: Put charge counters "
            "equal to its power on this Planet. Station only as a sorcery.)\n"
            "12+ | {G}, {T}: Add {G} for each creature you control."
        ),
    )
    land = _card(game, a, planet.name, ZoneType.BATTLEFIELD, card_def=planet)
    land.state.counters["charge"] = 11

    assert _mana_lines(game, a, land) == ["{T}: Add {G}."]

    land.state.counters["charge"] = 12
    assert _mana_lines(game, a, land) == ["{T}: Add {G}."]  # nothing else pays its {G}

    _card(game, a, "Forest", ZoneType.BATTLEFIELD)
    assert _mana_lines(game, a, land) == [
        "{T}: Add {G}.", "12+ | {G}, {T}: Add {G} for each creature you control."
    ]


# A text mana ability is offered only when every part of its cost can be
# paid, and activating it pays every part.

@pytest.mark.parametrize("name, line, kind, added", [
    ("TLAC::Water Pouch", "{T}, Remove a water counter: Add {U}.", "water", ["U"]),
    ("TMH::Time Capsule", "{T}, Remove a charge counter: Add {C}{C}.", "charge", ["C", "C"]),
])
async def test_a_counter_cost_needs_the_counter_and_removes_it(name, line, kind, added):
    game, a, _ = _game()
    source = _card(game, a, name, ZoneType.BATTLEFIELD)

    assert _mana_lines(game, a, source) == []

    source.state.counters[kind] = 1
    assert _mana_lines(game, a, source) == [line]
    assert await _produce(game, a, source, line) == added
    assert source.state.counters[kind] == 0
    assert source.state.tapped


async def test_a_mana_cost_is_paid_by_another_source():
    game, a, _ = _game()
    tatooine = _card(game, a, "SWR::Tatooine", ZoneType.BATTLEFIELD)
    line = "{1}, {T}: Add {R}{R}."

    # Tapping it pays {T}, so it cannot also pay the {1}.
    assert _mana_lines(game, a, tatooine) == ["{T}: Add {C}."]

    mountain = _card(game, a, "Mountain", ZoneType.BATTLEFIELD)
    assert _mana_lines(game, a, tatooine) == ["{T}: Add {C}.", line]
    assert await _produce(game, a, tatooine, line) == ["R", "R"]
    assert mountain.state.tapped and tatooine.state.tapped


async def test_tapping_another_creature_is_part_of_the_cost():
    game, a, _ = _game()
    drum = _card(game, a, "Springleaf Drum", ZoneType.BATTLEFIELD)
    # "Add one mana of any color" is one action per colour (MTG-17).
    lines = [f"{{T}}, Tap an untapped creature you control: Add {{{c}}}." for c in "WUBRG"]

    assert _mana_lines(game, a, drum) == []

    bear = _card(game, a, "Bear", ZoneType.BATTLEFIELD, card_def=_creature("Bear"))
    bear.entered_zone_at = game.state.timestamp  # summoning sickness does not stop this tap
    assert _mana_lines(game, a, drum) == lines
    assert await _produce(game, a, drum, lines[-1]) == ["G"]
    assert bear.state.tapped and drum.state.tapped


async def test_paying_life_is_part_of_the_cost():
    game, a, _ = _game()
    town = _card(game, a, "Starting Town", ZoneType.BATTLEFIELD)

    assert await _produce(game, a, town, "{T}, Pay 1 life: Add {G}.") == ["G"]
    assert a.life == 19


@pytest.mark.parametrize("name, line, added, zone", [
    ("Buried Treasure", "{T}, Sacrifice this artifact: Add {G}.", ["G"], ZoneType.GRAVEYARD),
    ("Ether", "{T}, Exile this artifact: Add {U}.", ["U"], ZoneType.EXILE),
])
async def test_the_source_leaving_is_part_of_the_cost(name, line, added, zone):
    game, a, _ = _game()
    source = _card(game, a, name, ZoneType.BATTLEFIELD)

    assert await _produce(game, a, source, line) == added
    assert source.zone == zone


def test_a_cost_the_mana_path_cannot_pay_is_not_offered():
    game, a, _ = _game()
    grove = make_land(
        name="Bounce Grove",
        text="{T}: Add {G}.\n{T}, Return a land you control to its owner's hand: Add {G}{G}.",
    )
    land = _card(game, a, grove.name, ZoneType.BATTLEFIELD, card_def=grove)

    assert _mana_lines(game, a, land) == ["{T}: Add {G}."]
