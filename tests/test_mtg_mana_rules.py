"""Magic's mana works as printed, tapped by hand and through auto-pay.

Each test builds a real ``Game`` with real card definitions and reads what
a player meets: ``PrioritySystem.get_legal_actions`` (the list the server
sends the client and the bot picks from), the action's execution, and
``ManaSystem.can_cast`` / ``pay_cost`` (auto-pay).
"""
from src.cards import ALL_CARDS
from src.cards.custom import CUSTOM_CARDS
from src.cards.set_registry import get_cards_in_set
from src.engine import ActionType, Event, EventType, Game, PlayerAction, make_creature
from src.engine.activated import register_activated_ability
from src.engine.turn import Phase, Step
from src.engine.types import ZoneType


def _game():
    game = Game()
    a, b = game.add_player("A"), game.add_player("B")
    ts = game.turn_manager.turn_state
    ts.active_player_id, ts.phase, ts.step = a.id, Phase.PRECOMBAT_MAIN, Step.MAIN
    return game, a, b


def _card(game, player, name, zone=ZoneType.BATTLEFIELD, domain=None):
    card_def = get_cards_in_set(domain)[name] if domain else (ALL_CARDS.get(name) or CUSTOM_CARDS[name])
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


# A creature's own {T} abilities work from its controller's next turn, and
# not on the turn it entered (CR 302.6).

def _two_player_game():
    game = Game()
    a, b = game.add_player("A"), game.add_player("B")
    game.turn_manager.set_turn_order([a.id, b.id])
    for player in (a, b):
        for _ in range(10):
            _card(game, player, "Island", ZoneType.LIBRARY)
    return game, a, b


async def _offered_on_entry_turn_and_next(game, a, b, creature, prefix):
    """``creature`` enters from A's hand by ZONE_CHANGE in A's first main
    phase. Returns its abilities with ``prefix`` that A is offered in the
    second main phase of that turn and of A's next turn, through
    ``TurnManager.run_turn``."""
    offered = {}

    async def enter_then_watch(player_id, legal_actions):
        turn = game.turn_manager.turn_state
        if player_id == a.id and turn.active_player_id == a.id:
            if creature.zone == ZoneType.HAND:
                game.emit(Event(type=EventType.ZONE_CHANGE, payload={
                    "object_id": creature.id, "from_zone_type": ZoneType.HAND,
                    "to_zone_type": ZoneType.BATTLEFIELD,
                }))
            elif turn.phase == Phase.POSTCOMBAT_MAIN:
                offered.setdefault(turn.turn_number, sorted(
                    la.ability_id for la in legal_actions
                    if la.source_id == creature.id and (la.ability_id or "").startswith(prefix)
                ))
        return PlayerAction(type=ActionType.PASS, player_id=player_id)

    game.set_human_action_handler(enter_then_watch)
    for player in (a, b, a):
        await game.turn_manager.run_turn(player.id)
    return offered[1], offered[3]


async def test_a_mana_creature_taps_for_mana_from_its_controllers_next_turn():
    game, a, b = _two_player_game()
    elves = _card(game, a, "Llanowar Elves", ZoneType.HAND)

    entry_turn, next_turn = await _offered_on_entry_turn_and_next(game, a, b, elves, "mana:")

    assert entry_turn == []
    assert next_turn == ["mana:0"]


def _draw_tapper_setup(obj, state):
    register_activated_ability(
        obj, "{T}", lambda o, s, t: [Event(type=EventType.DRAW, payload={"player": o.controller, "count": 1})],
        description="{T}: Draw a card.",
    )
    return []


async def test_a_registered_tap_ability_works_from_its_controllers_next_turn():
    tapper = make_creature(
        name="Tapper", power=1, toughness=1, mana_cost="{1}", text="{T}: Draw a card.",
        setup_interceptors=_draw_tapper_setup,
    )
    game, a, b = _two_player_game()
    creature = game.create_object(
        name=tapper.name, owner_id=a.id, zone=ZoneType.HAND,
        characteristics=tapper.characteristics, card_def=tapper,
    )

    entry_turn, next_turn = await _offered_on_entry_turn_and_next(game, a, b, creature, "activated:")

    assert entry_turn == []
    assert next_turn == ["activated:0"]


async def test_rhys_the_redeemed_makes_a_token_from_its_controllers_next_turn():
    game, a, b = _two_player_game()
    for _ in range(3):
        _card(game, a, "Forest")
    rhys = _card(game, a, "Rhys the Redeemed", ZoneType.HAND, domain="FBM")

    entry_turn, next_turn = await _offered_on_entry_turn_and_next(game, a, b, rhys, "activated:")

    assert entry_turn == []
    assert next_turn == ["activated:0"]


# One reader of a permanent's mana abilities: it reads Bloom Tender's "for
# each color" and Suspended Island's counter-held ability from rules text.

BLOOM_TENDER = {"Lorwyn Eclipsed": dict(name="Bloom Tender"), "Fae but Mid": dict(name="Bloom Tender", domain="FBM")}
VIVID = "Vivid — {T}: For each color among permanents you control, add one mana of that color."


def _bloom_board(printing):
    """Bloom Tender (green) beside a green and a blue permanent that make no mana."""
    game, a, _ = _game()
    tender = _card(game, a, **BLOOM_TENDER[printing])
    _card(game, a, "Grizzly Bears")
    _card(game, a, "Aquatic Alchemist")
    return game, a, tender


async def test_bloom_tender_taps_by_hand_for_each_colour_among_your_permanents():
    for printing in BLOOM_TENDER:
        game, a, tender = _bloom_board(printing)

        assert _offers(game, a, tender) == [("mana:0", VIVID)], printing
        added, pool = await _activate(game, a, tender, "mana:0")
        assert sorted(added) == ["G", "U"] and pool == ["G", "U"], printing


async def test_suspended_island_taps_for_two_blue_only_while_it_has_a_time_counter():
    game, a, _ = _game()
    island = _card(game, a, "Suspended Island", domain="TMH")

    assert _offers(game, a, island) == []

    island.state.counters["time"] = 1
    assert _offers(game, a, island) == [("mana:0", "{T}: Add {U}{U}.")]
    assert await _activate(game, a, island, "mana:0") == (["U", "U"], ["U", "U"])


async def test_a_basic_land_type_taps_for_its_colour_when_the_text_does_not_say_so():
    game, a, _ = _game()
    forest = _card(game, a, "Forest", domain="OPC")
    assert (forest.card_def.text or "") == ""

    [(ability_id, line)] = _offers(game, a, forest)
    assert line == "{T}: Add {G}."
    assert await _activate(game, a, forest, ability_id) == (["G"], ["G"])


# Auto-pay taps a source for the mana its abilities make now: it reads each
# "Activate only if" clause, counts every unit a source makes, and spends
# "Spend this mana only ..." mana only on a spell the clause admits.

def _pays(game, player, cost, for_card=None):
    """Whether auto-pay can pay ``cost`` (for ``for_card``), and whether it does."""
    from src.engine.mana import ManaCost
    parsed = ManaCost.parse(cost)
    return (game.mana_system.can_cast(player.id, parsed, for_card=for_card),
            game.mana_system.pay_cost(player.id, parsed, for_card=for_card))


def test_auto_pay_reads_floodfarm_verges_condition():
    game, a, _ = _game()
    verge, mountain = _card(game, a, "Floodfarm Verge"), _card(game, a, "Mountain")

    assert _pays(game, a, "{U}") == (False, False)
    assert not verge.state.tapped and not mountain.state.tapped

    game, a, _ = _game()
    verge, plains = _card(game, a, "Floodfarm Verge"), _card(game, a, "Plains")

    assert _pays(game, a, "{W}{U}") == (True, True)
    assert verge.state.tapped and plains.state.tapped


def test_bloom_tender_pays_two_colours_from_one_tap():
    for printing in BLOOM_TENDER:
        game, a, tender = _bloom_board(printing)

        assert _pays(game, a, "{G}{U}") == (True, True), printing
        assert tender.state.tapped
        assert game.mana_system.get_pool(a.id).total() == 0


def test_mana_a_source_makes_beyond_the_cost_goes_to_the_pool():
    game, a, tender = _bloom_board("Fae but Mid")

    assert _pays(game, a, "{G}") == (True, True)
    assert tender.state.tapped
    assert [unit.color.value for unit in game.mana_system.get_pool(a.id).mana] == ["U"]


def test_suspended_island_pays_two_blue_only_with_a_time_counter():
    game, a, _ = _game()
    island = _card(game, a, "Suspended Island", domain="TMH")

    assert _pays(game, a, "{U}") == (False, False)

    island.state.counters["time"] = 1
    assert _pays(game, a, "{U}{U}") == (True, True)
    assert island.state.tapped


def test_lys_alana_dignitary_pays_two_green_only_with_an_elf_card_in_the_graveyard():
    game, a, _ = _game()
    dignitary = _card(game, a, "Lys Alana Dignitary")

    assert _pays(game, a, "{G}") == (False, False)

    _card(game, a, "Llanowar Elves", ZoneType.GRAVEYARD)
    assert _pays(game, a, "{G}{G}") == (True, True)
    assert dignitary.state.tapped


def test_auto_pay_spends_restricted_mana_from_a_land_only_on_what_its_clause_admits():
    game, a, _ = _game()
    cavern = _card(game, a, "Cavern of Souls")
    cavern.state.chosen_type = "Elf"
    elves = _card(game, a, "Llanowar Elves", ZoneType.HAND)
    growth = _card(game, a, "Giant Growth", ZoneType.HAND)

    assert _pays(game, a, "{G}") == (False, False)
    assert _pays(game, a, "{G}", for_card=growth) == (False, False)
    assert _pays(game, a, "{G}", for_card=elves) == (True, True)
    assert cavern.state.tapped

    cavern.state.tapped = False
    assert _pays(game, a, "{1}") == (True, True)
    assert cavern.state.tapped


def test_a_land_that_makes_two_colourless_pays_two_generic():
    game, a, _ = _game()
    archway = _card(game, a, "Arid Archway")

    assert _pays(game, a, "{2}") == (True, True)
    assert archway.state.tapped
