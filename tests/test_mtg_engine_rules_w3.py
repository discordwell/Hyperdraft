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


# Step 2. "Spend this mana only to cast ..." read as printed.

def _spell(game, player, name, types, subtypes=(), mana_cost="{G}", zone=ZoneType.HAND, colors=()):
    """A card in ``zone`` (the hand by default) with the types it is cast as."""
    from src.engine.types import CardDefinition, Characteristics
    card_def = CardDefinition(
        name=name, mana_cost=mana_cost, text="",
        characteristics=Characteristics(
            types=set(types), subtypes=set(subtypes), colors=set(colors), mana_cost=mana_cost,
        ),
    )
    return _card(game, player, name, zone, card_def=card_def)


def _reading(name, source=None):
    from src.engine.mana import parse_spend_restriction
    return parse_spend_restriction(ALL_CARDS[name].text, source=source)


def test_each_restriction_reads_as_printed():
    from src.engine.types import CardType
    game, a, _ = _game()
    elf = _spell(game, a, "Elf", {CardType.CREATURE}, {"Elf"})
    goblin = _spell(game, a, "Goblin", {CardType.CREATURE}, {"Goblin"})
    kindred = _spell(game, a, "Elf Kindred Instant", {CardType.INSTANT}, {"Elf"})
    instant = _spell(game, a, "Instant", {CardType.INSTANT})
    dragon = _spell(game, a, "Dragon", {CardType.CREATURE}, {"Dragon"})
    elemental = _spell(game, a, "Elemental", {CardType.CREATURE}, {"Elemental"})
    in_exile = _spell(game, a, "Exiled Instant", {CardType.INSTANT}, zone=ZoneType.EXILE)
    cavern = _card(game, a, "Cavern of Souls")
    cavern.state.chosen_type = "Elf"

    def admits(name, *cards, source=None):
        predicate, _ = _reading(name, source)
        return [card.name for card in cards if predicate(card)]

    everything = (elf, goblin, kindred, instant, dragon, elemental, in_exile)
    assert admits("Cavern of Souls", *everything, source=cavern) == ["Elf"]
    assert admits("Secluded Courtyard", *everything, source=cavern) == ["Elf"]
    assert admits("Eclipsed Realms", *everything, source=cavern) == ["Elf", "Elf Kindred Instant"]
    assert admits("Interdimensional Web Watch", *everything) == ["Exiled Instant"]
    assert admits("Maelstrom of the Spirit Dragon", *everything) == ["Dragon"]
    assert admits("Rockface Village", *everything) == ["Elf", "Goblin", "Dragon", "Elemental"]
    assert admits("Flamebraider", *everything) == ["Elemental"]
    assert [_reading(name, cavern)[1] for name in ("Cavern of Souls", "Eclipsed Realms")] == [
        "creature spells of the chosen type (Elf)", "spells of the chosen type (Elf)",
    ]


def test_a_chosen_type_restriction_with_no_choice_admits_no_spell():
    from src.engine.types import CardType
    game, a, _ = _game()
    elf = _spell(game, a, "Elf", {CardType.CREATURE}, {"Elf"})
    cavern = _card(game, a, "Cavern of Souls")

    for name in ("Cavern of Souls", "Eclipsed Realms", "Secluded Courtyard"):
        assert not _reading(name)[0](elf), name
        assert not _reading(name, source=cavern)[0](elf), name


def test_cavern_of_souls_any_colour_ability_carries_the_restriction_of_its_chosen_type():
    from src.engine import mana
    from src.engine.types import CardType
    game, a, _ = _game()
    elf = _spell(game, a, "Elf", {CardType.CREATURE}, {"Elf"})
    goblin = _spell(game, a, "Goblin", {CardType.CREATURE}, {"Goblin"})
    cavern = _card(game, a, "Cavern of Souls")
    cavern.state.chosen_type = "Elf"

    colourless, any_colour = mana.mana_abilities(cavern, a.id, game.state)

    assert colourless.restriction is None and not colourless.restricted
    assert any_colour.restricted and any_colour.restriction(elf) and not any_colour.restriction(goblin)


# Step 3. Auto-pay spends what a source can make: restricted mana on a spell
# its restriction admits, and a source whose cost asks for life or for
# tapping another permanent, paying that part too.

def _castable(game, player, card):
    return any(
        la.type == ActionType.CAST_SPELL and la.card_id == card.id
        for la in game.priority_system.get_legal_actions(player.id)
    )


async def _cast(game, player, card):
    await game.priority_system._execute_action(PlayerAction(
        type=ActionType.CAST_SPELL, player_id=player.id, card_id=card.id,
    ))
    return card.zone


def _cavern_board(chosen_type):
    from src.engine.types import CardType
    game, a, _ = _game()
    cavern = _card(game, a, "Cavern of Souls")
    if chosen_type:
        cavern.state.chosen_type = chosen_type
    spells = {
        "Elf": _spell(game, a, "Green Elf", {CardType.CREATURE}, {"Elf"}),
        "Goblin": _spell(game, a, "Green Goblin", {CardType.CREATURE}, {"Goblin"}),
        "Instant": _spell(game, a, "Green Instant", {CardType.INSTANT}),
    }
    return game, a, cavern, spells


async def test_cavern_of_souls_pays_for_a_creature_spell_of_its_chosen_type():
    game, a, cavern, spells = _cavern_board("Elf")

    assert {kind: _castable(game, a, card) for kind, card in spells.items()} == {
        "Elf": True, "Goblin": False, "Instant": False,
    }
    assert await _cast(game, a, spells["Elf"]) == ZoneType.STACK
    assert cavern.state.tapped


def test_cavern_of_souls_with_no_chosen_type_pays_for_no_coloured_spell():
    """Guard: with no choice recorded, its restricted mana admits no spell."""
    game, a, _, spells = _cavern_board(None)

    assert [kind for kind, card in spells.items() if _castable(game, a, card)] == []


def _pays(game, player, cost, for_card=None):
    """Whether auto-pay can pay ``cost``, and whether it does."""
    from src.engine.mana import ManaCost
    parsed = ManaCost.parse(cost)
    return (game.mana_system.can_cast(player.id, parsed, for_card=for_card),
            game.mana_system.pay_cost(player.id, parsed, for_card=for_card))


def test_starting_town_pays_a_green_spell_and_its_controller_pays_a_life():
    game, a, _ = _game()
    town = _card(game, a, "Starting Town")

    assert _pays(game, a, "{G}") == (True, True)
    assert town.state.tapped and a.life == 19


def test_starting_town_pays_generic_mana_with_its_colourless_for_no_life():
    """Guard: the free {C} ability is tried before the coloured one for a life."""
    game, a, _ = _game()
    town = _card(game, a, "Starting Town")

    assert _pays(game, a, "{1}") == (True, True)
    assert town.state.tapped and a.life == 20


def test_starting_town_pays_for_coloured_mana_only_while_its_controller_has_the_life():
    """CR 119.4: a player at 0 life cannot pay 1 life; at 1 life they can."""
    game, a, _ = _game()
    town = _card(game, a, "Starting Town")
    a.life = 0

    assert _pays(game, a, "{G}") == (False, False)
    assert not town.state.tapped and a.life == 0

    a.life = 1
    assert _pays(game, a, "{G}") == (True, True)
    assert town.state.tapped and a.life == 0


def test_gene_pollinator_pays_blue_and_taps_another_permanent_for_its_cost():
    game, a, _ = _game()
    pollinator = _card(game, a, "Gene Pollinator")
    other = _card(game, a, "Leonin Skyhunter")

    assert _pays(game, a, "{U}") == (True, True)
    assert pollinator.state.tapped and other.state.tapped


def test_gene_pollinator_is_counted_only_while_another_permanent_can_be_tapped():
    game, a, _ = _game()
    pollinator = _card(game, a, "Gene Pollinator")
    other = _card(game, a, "Leonin Skyhunter")
    other.state.tapped = True

    assert _pays(game, a, "{U}") == (False, False)
    assert not pollinator.state.tapped
    assert not game.mana_system.taps_when_paying(pollinator)

    other.state.tapped = False
    assert game.mana_system.taps_when_paying(pollinator)


def test_a_permanent_tapped_for_mana_is_not_also_tapped_for_gene_pollinators_cost():
    """Forest and Gene Pollinator cannot pay {G}{U}: the Pollinator must tap
    the Forest for its cost."""
    game, a, _ = _game()
    pollinator, forest = _card(game, a, "Gene Pollinator"), _card(game, a, "Forest")

    assert _pays(game, a, "{G}{U}") == (False, False)
    assert not pollinator.state.tapped and not forest.state.tapped

    island = _card(game, a, "Island")
    assert _pays(game, a, "{U}{B}") == (True, True)
    assert pollinator.state.tapped and forest.state.tapped and island.state.tapped


def test_maelstrom_of_the_spirit_dragon_pays_for_a_dragon_and_not_a_goblin():
    from src.engine.types import CardType
    game, a, _ = _game()
    maelstrom = _card(game, a, "Maelstrom of the Spirit Dragon")
    dragon = _spell(game, a, "Red Dragon", {CardType.CREATURE}, {"Dragon"}, mana_cost="{R}")
    goblin = _spell(game, a, "Red Goblin", {CardType.CREATURE}, {"Goblin"}, mana_cost="{R}")

    assert (_castable(game, a, dragon), _castable(game, a, goblin)) == (True, False)
    assert _pays(game, a, "{R}", for_card=goblin) == (False, False)
    assert _pays(game, a, "{R}", for_card=dragon) == (True, True)
    assert maelstrom.state.tapped


def test_rockface_villages_red_pays_for_a_creature_and_its_colourless_for_an_instants_generic():
    from src.engine.types import CardType
    game, a, _ = _game()
    village = _card(game, a, "Rockface Village")
    creature = _spell(game, a, "Red Creature", {CardType.CREATURE}, mana_cost="{R}")
    instant = _spell(game, a, "Red Instant", {CardType.INSTANT}, mana_cost="{R}")
    generic = _spell(game, a, "Generic Instant", {CardType.INSTANT}, mana_cost="{1}")

    assert [_castable(game, a, card) for card in (creature, instant, generic)] == [True, False, True]
    assert _pays(game, a, "{1}", for_card=generic) == (True, True)
    assert village.state.tapped


def test_restricted_mana_pays_no_cost_of_a_permanent_on_the_battlefield():
    """Guard: a restriction to casting spells admits no permanent, so a
    creature's own ability cost is not paid with it, though the creature is a
    creature (the base never counted a restricted source at all)."""
    from src.engine.types import CardType
    game, a, _ = _game()
    _card(game, a, "Rockface Village")
    creature = _spell(game, a, "Red Creature", {CardType.CREATURE}, mana_cost="{R}", zone=ZoneType.BATTLEFIELD)

    assert _pays(game, a, "{R}", for_card=creature) == (False, False)


# Step 4. "Two mana in any combination of colors" and "one mana of any of
# the exiled cards' colors" read exactly.

def test_flamebraider_is_offered_each_pair_of_colours_by_hand():
    game, a, _ = _game()
    braider = _card(game, a, "Flamebraider")

    offers = _offers(game, a, braider)

    assert len(offers) == 15
    assert ("mana:0:RG", "{T}: Add {R}{G}. Spend this mana only to cast Elemental spells or activate "
            "abilities of Elemental sources.") in offers


async def test_flamebraider_tapped_by_hand_adds_the_pair_chosen():
    game, a, _ = _game()
    braider = _card(game, a, "Flamebraider")

    added, _ = await _activate(game, a, braider, "mana:0:RG")

    assert added == ["R", "G"]


def test_flamebraider_pays_red_and_green_for_an_elemental_spell_and_not_another():
    from src.engine.types import CardType
    game, a, _ = _game()
    braider = _card(game, a, "Flamebraider")
    elemental = _spell(game, a, "Elemental", {CardType.CREATURE}, {"Elemental"}, mana_cost="{R}{G}")
    other = _spell(game, a, "Bear", {CardType.CREATURE}, {"Bear"}, mana_cost="{R}{G}")

    assert (_castable(game, a, elemental), _castable(game, a, other)) == (True, False)
    assert _pays(game, a, "{R}{G}", for_card=elemental) == (True, True)
    assert braider.state.tapped


def test_flamebraiders_second_mana_goes_to_the_pool_with_its_restriction():
    from src.engine.types import CardType
    game, a, _ = _game()
    _card(game, a, "Flamebraider")
    elemental = _spell(game, a, "Elemental", {CardType.CREATURE}, {"Elemental"}, mana_cost="{R}")
    other = _spell(game, a, "Bear", {CardType.CREATURE}, {"Bear"}, mana_cost="{1}")

    assert _pays(game, a, "{R}", for_card=elemental) == (True, True)
    [left] = game.mana_system.get_pool(a.id).mana
    assert left.restriction is not None
    assert _pays(game, a, "{1}", for_card=other) == (False, False)


def _pit_with_exiled(*colours):
    """Pit of Offerings with one exiled card of each colour in its
    ``exiled_with_source``, as its enters trigger would record them."""
    from src.engine.types import CardType
    game, a, b = _game()
    pit = _card(game, a, "Pit of Offerings")
    for colour in colours:
        card = _spell(game, b, f"Exiled {colour.name}", {CardType.CREATURE}, zone=ZoneType.EXILE, colors={colour})
        pit.state.exiled_with_source.append(card.id)
    return game, a, pit


def test_pit_of_offerings_offers_the_exiled_cards_colours():
    from src.engine.types import Color
    game, a, pit = _pit_with_exiled(Color.RED, Color.BLUE)

    coloured = [line for _, line in _offers(game, a, pit) if line != "{T}: Add {C}."]

    assert coloured == ["{T}: Add {U}.", "{T}: Add {R}."]


def test_pit_of_offerings_with_nothing_exiled_offers_no_coloured_mana():
    game, a, pit = _pit_with_exiled()

    assert [line for _, line in _offers(game, a, pit)] == ["{T}: Add {C}."]


# Step 5. One summoning-sickness rule for anything that is a creature.

def _animated_forest(entered_this_turn):
    from src.cards.interceptor_helpers import becomes_creature
    from src.engine import mana
    game, a, _ = _game()
    game.state.turn_start_timestamp = game.state.next_timestamp()
    forest = _card(game, a, "Forest")
    forest.entered_zone_at = game.state.next_timestamp() if entered_this_turn else game.state.turn_start_timestamp - 1
    becomes_creature(forest, game.state, power=2, toughness=2)
    return game, a, forest, mana


def test_a_land_animated_the_turn_it_entered_is_summoning_sick():
    game, a, forest, mana = _animated_forest(entered_this_turn=True)

    assert mana.summoning_sick(forest, game.state)
    assert _offers(game, a, forest) == []
    assert not game.mana_system.taps_when_paying(forest)


def test_a_land_animated_after_the_turn_it_entered_is_not_summoning_sick():
    """Guard."""
    game, a, forest, mana = _animated_forest(entered_this_turn=False)

    assert not mana.summoning_sick(forest, game.state)
    assert [line for _, line in _offers(game, a, forest)] == ["{T}: Add {G}."]


# Step 6. Lifelink damage to a planeswalker gains its controller life, and a
# loyalty cost counts once without the old workaround.

def _creature(game, player, name, power, toughness, *keywords):
    from src.engine.types import CardType, Characteristics
    obj = game.create_object(
        name=name, owner_id=player.id, zone=ZoneType.BATTLEFIELD,
        characteristics=Characteristics(
            types={CardType.CREATURE}, power=power, toughness=toughness,
            abilities=[{"keyword": keyword} for keyword in keywords],
        ),
    )
    obj.entered_zone_at = -1
    obj.state.summoning_sickness = False
    return obj


def _ral_against(game, player, loyalty=4):
    ral = _card(game, player, "Ral, Crackling Wit")
    ral.state.counters["loyalty"] = loyalty
    return ral


def _hit(game, source, target, amount):
    from src.engine import Event
    game.emit(Event(type=EventType.DAMAGE, payload={"target": target.id, "amount": amount, "source": source.id},
                    source=source.id))


def test_lifelink_damage_to_a_planeswalker_gains_its_controller_that_much():
    game, a, d = _game()
    ral = _ral_against(game, d)
    linker = _creature(game, a, "Linker", 2, 2, "lifelink")

    _hit(game, linker, ral, 2)

    assert ral.state.counters["loyalty"] == 2
    assert a.life == 22


def test_damage_to_a_planeswalker_without_lifelink_gains_nothing():
    """Guard."""
    game, a, d = _game()
    ral = _ral_against(game, d)
    bear = _creature(game, a, "Bear", 2, 2)

    _hit(game, bear, ral, 2)

    assert ral.state.counters["loyalty"] == 2
    assert a.life == 20


def test_lifelink_from_a_source_in_the_graveyard_still_gains():
    """CR 702.15b reads the source as it last existed: a spell or a creature
    that has left the battlefield by the time its damage resolves still has
    lifelink."""
    game, a, d = _game()
    ral = _ral_against(game, d)
    linker = _creature(game, a, "Linker", 2, 2, "lifelink")
    game.state.zones["battlefield"].objects.remove(linker.id)
    linker.zone = ZoneType.GRAVEYARD

    _hit(game, linker, ral, 3)

    assert ral.state.counters["loyalty"] == 1
    assert a.life == 23


async def test_an_unblocked_lifelink_attacker_hitting_a_planeswalker_gains_in_combat():
    from src.engine import AttackDeclaration
    game, a, d = _game()
    ral = _ral_against(game, d)
    linker = _creature(game, a, "Linker", 2, 2, "lifelink")
    game.set_attack_handler(lambda player_id, legal: [AttackDeclaration(linker.id, ral.id)])
    game.set_block_handler(lambda player_id, attacks, legal: [])

    await game.combat_manager.run_combat()

    assert ral.state.counters["loyalty"] == 2
    assert (a.life, d.life) == (22, 20)


async def test_rals_registered_minus_three_takes_four_loyalty_to_one():
    """Guard: MTG-16's paid_as_cost mark counts a registered loyalty cost
    once with the double-decrement workaround deleted."""
    game, a, _ = _game()
    ral = _ral_against(game, a)
    [minus_three] = [
        la for la in game.priority_system.get_legal_actions(a.id)
        if la.source_id == ral.id and la.ability_id == "activated:1"
    ]

    await game.priority_system._execute_action(PlayerAction(
        type=minus_three.type, player_id=a.id, source_id=ral.id, ability_id=minus_three.ability_id,
    ))

    assert ral.state.counters["loyalty"] == 1


# Step 7. A cast permission and a copied keyword apply from where their card
# is (``queries.interceptor_is_live``), with fixture interceptors as
# tests/test_zone_gating.py builds them.

def _query_interceptor(game, source, event_type, handler, duration=None, object_id=None):
    from src.engine.types import Interceptor, InterceptorPriority, new_id
    interceptor = Interceptor(
        id=new_id(), source=source.id, controller=source.controller, priority=InterceptorPriority.QUERY,
        filter=lambda event, state: event.type == event_type and (
            object_id is None or event.payload.get("object_id") == object_id),
        handler=handler, duration=duration,
    )
    game.register_interceptor(interceptor, source)
    return interceptor


def _allow_cast(event, state):
    from src.engine.types import InterceptorAction, InterceptorResult
    allowed = event.copy()
    allowed.payload["allowed"] = True
    return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=allowed)


def _grant_flying(event, state):
    from src.engine.types import InterceptorAction, InterceptorResult
    granted = event.copy()
    granted.payload["granted"] = list(granted.payload.get("granted") or []) + ["flying"]
    return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=granted)


def _castable_from_graveyard(granter_zone, *, own=False):
    from src.engine.cast_permission import is_castable_from_zone
    from src.engine.types import CardType
    game, a, _ = _game()
    target = _spell(game, a, "Grave Card", {CardType.CREATURE}, zone=ZoneType.GRAVEYARD)
    granter = target if own else _spell(game, a, "Granter", {CardType.CREATURE}, zone=granter_zone)
    _query_interceptor(game, granter, EventType.QUERY_CAST_LEGALITY, _allow_cast)
    return is_castable_from_zone(target.id, ZoneType.GRAVEYARD, game.state)


def test_a_cast_permission_from_a_card_in_the_library_lets_no_other_card_be_cast():
    assert not _castable_from_graveyard(ZoneType.LIBRARY)


def test_a_cast_permission_from_a_card_on_the_battlefield_lets_another_card_be_cast():
    """Guard."""
    assert _castable_from_graveyard(ZoneType.BATTLEFIELD)


def test_a_cards_permission_for_itself_holds_in_the_graveyard():
    """Guard: the card being cast is the subject of its own permission."""
    assert _castable_from_graveyard(None, own=True)


def _copy_with_keyword_granted_from(grantor_zone):
    from src.cards.interceptor_helpers import becomes_copy_of
    from src.engine.queries import has_ability
    from src.engine.types import CardType
    game, a, _ = _game()
    source = _creature(game, a, "Source", 2, 2)
    grantor = _spell(game, a, "Grantor", {CardType.CREATURE}, zone=grantor_zone)
    _query_interceptor(game, grantor, EventType.QUERY_ABILITIES, _grant_flying,
                       duration="while_on_battlefield", object_id=source.id)
    copy = _creature(game, a, "Copy", 1, 1)
    becomes_copy_of(copy, source, game.state)
    return has_ability(copy, "flying", game.state)


def test_a_copy_does_not_take_a_keyword_granted_by_a_card_in_the_library():
    assert not _copy_with_keyword_granted_from(ZoneType.LIBRARY)


def test_a_copy_takes_a_keyword_granted_from_the_battlefield():
    """Guard."""
    assert _copy_with_keyword_granted_from(ZoneType.BATTLEFIELD)


# Step 8. The legal-action packet and the legacy bot's threat scores see a
# keyword printed only in rules text, as ``has_ability`` does.

def _flyers():
    """Leonin Skyhunter (2/2, its Flying printed only in its text), the same
    body with Flying as a keyword ability, and the same body without it."""
    import dataclasses
    game, a, b = _game()
    printed = _card(game, b, "Leonin Skyhunter")
    base = ALL_CARDS["Leonin Skyhunter"]

    def body(name, abilities):
        return dataclasses.replace(base, name=name, text="", characteristics=dataclasses.replace(
            base.characteristics, abilities=abilities))

    keyword = _card(game, b, "", card_def=body("Keyword Skyhunter", [{"keyword": "flying"}]))
    plain = _card(game, b, "", card_def=body("Plain Skyhunter", []))
    return game, a, printed, keyword, plain


def test_the_legal_action_packet_lists_a_printed_flying():
    from src.engine.mtg_legal_actions import _public_card
    game, _, printed, keyword, plain = _flyers()

    assert [_public_card(game, card)["abilities"] for card in (printed, keyword, plain)] == [
        ["flying"], ["flying"], [],
    ]


def test_the_legacy_bot_scores_a_printed_flyer_as_a_flyer():
    from src.ai.engine import AIEngine
    game, a, printed, keyword, plain = _flyers()
    ai = AIEngine()

    def target_score(card):
        return ai._score_target(card.id, game.state, a.id, True)

    def damage_score(card):
        return ai._score_damage_target(card.id, game.state, a.id)

    for score in (target_score, damage_score):
        assert score(printed) == score(keyword) > score(plain), score.__name__
