"""Magic engine rules read as printed (MTG-17, wave 3).

Each test builds a real ``Game`` with real card definitions and reads what a
player meets: the legal-action list (``PrioritySystem.get_legal_actions``),
the action's execution, auto-pay (``ManaSystem.can_cast`` / ``pay_cost``),
the event pipeline and the packets a bot reads.
"""
from src.cards import ALL_CARDS
from src.engine import ActionType, EventType, Game, PlayerAction
from src.engine.turn import Phase, Step
from src.engine.types import ZoneType

COLOURS = "WUBRG"


def _game():
    game = Game()
    a, b = game.add_player("A"), game.add_player("B")
    ts = game.turn_manager.turn_state
    ts.active_player_id, ts.phase, ts.step = a.id, Phase.PRECOMBAT_MAIN, Step.MAIN
    return game, a, b


def _card(game, player, name, zone=ZoneType.BATTLEFIELD, card_def=None):
    card_def = card_def or ALL_CARDS[name]
    obj = game.create_object(
        name=card_def.name, owner_id=player.id, zone=zone,
        characteristics=card_def.characteristics, card_def=card_def,
    )
    obj.entered_zone_at = -1  # on the battlefield since an earlier turn
    return obj


def _offers(game, player, source):
    return [
        (la.ability_id, la.description.removeprefix(f"Activate {source.name}: "))
        for la in game.priority_system.get_legal_actions(player.id)
        if la.source_id == source.id and (la.ability_id or "").startswith("mana:")
    ]


async def _activate(game, player, source, ability_id):
    """The colours one activation adds; the events it made."""
    events = await game.priority_system._execute_action(PlayerAction(
        type=ActionType.ACTIVATE_ABILITY, player_id=player.id, source_id=source.id, ability_id=ability_id,
    ))
    return [e.payload["color"] for e in events if e.type == EventType.MANA_PRODUCED], events


# Step 1. "One mana of any color" tapped by hand adds the colour chosen.

async def test_starting_town_tapped_by_hand_for_green_adds_green_and_costs_a_life():
    game, a, _ = _game()
    town = _card(game, a, "Starting Town")

    [(ability_id, line)] = [
        offer for offer in _offers(game, a, town) if offer[1].startswith("{T}, Pay 1 life: Add {G}")
    ]
    assert line == "{T}, Pay 1 life: Add {G}."
    added, _ = await _activate(game, a, town, ability_id)

    assert added == ["G"]
    assert a.life == 19
    assert town.state.tapped


async def test_gene_pollinator_is_offered_each_colour_and_taps_another_permanent_for_it():
    game, a, _ = _game()
    pollinator = _card(game, a, "Gene Pollinator")
    forest = _card(game, a, "Forest")

    offers = _offers(game, a, pollinator)
    assert [line for _, line in offers] == [
        f"{{T}}, Tap an untapped permanent you control: Add {{{c}}}." for c in COLOURS
    ]
    assert [ability_id.rsplit(":", 1)[1] for ability_id, _ in offers] == list(COLOURS)

    blue = next(ability_id for ability_id, _ in offers if ability_id.endswith(":U"))
    added, _ = await _activate(game, a, pollinator, blue)

    assert added == ["U"]
    assert pollinator.state.tapped and forest.state.tapped
    assert [unit.color.value for unit in game.mana_system.get_pool(a.id).mana] == ["U"]


async def test_cavern_of_souls_tapped_by_hand_for_green_adds_restricted_green():
    """The plan's first proof (wave-3 checker, 2026-12-13). At the base the
    any-colour ability added {C}. What this mana may pay for by hand waits for
    the source argument of ``parse_spend_restriction`` (step 2), which the hand
    path in ``priority.py`` passes from MTG-6b (W4); until then it carries a
    restriction that admits no spell, since the reader cannot see the chosen
    type."""
    game, a, _ = _game()
    cavern = _card(game, a, "Cavern of Souls")

    [green] = [ability_id for ability_id, line in _offers(game, a, cavern) if line.startswith("{T}: Add {G}.")]
    added, _ = await _activate(game, a, cavern, green)

    assert added == ["G"]
    [unit] = game.mana_system.get_pool(a.id).mana
    assert unit.color.value == "G" and unit.restriction is not None


async def test_a_plain_mana_action_on_an_any_colour_line_adds_nothing():
    """Guard: MTG-8's rule for a choice line holds for an any-colour line."""
    game, a, _ = _game()
    town = _card(game, a, "Starting Town")
    index = next(ability_id for ability_id, line in _offers(game, a, town) if "Pay 1 life" in line).split(":")[1]

    added, _ = await _activate(game, a, town, f"mana:{index}")

    assert added == [] and not town.state.tapped and a.life == 20
