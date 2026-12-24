"""Magic's mana works as printed, tapped by hand and through auto-pay.

Each test builds a real ``Game`` with real card definitions and reads what
a player meets: ``PrioritySystem.get_legal_actions`` (the list the server
sends the client and the bot picks from), the action's execution, and
``ManaSystem.can_cast`` / ``pay_cost`` (auto-pay).
"""
from itertools import combinations

import pytest
from mtg_small_cards import CARDS
from src.ai.mtg import registry
from src.ai.mtg.port import PORT
from src.cards.card_factories import make_land
from src.cards.interceptor_helpers import becomes_creature
from src.engine import ActionType, Event, EventType, Game, PlayerAction, make_creature
from src.engine.activated import register_activated_ability
from src.engine.mana import ManaCost, ManaType
from src.engine.steady import supposing
from src.engine.turn import Phase, Step
from src.engine.types import ZoneType


def _game():
    game = Game()
    a, b = game.add_player("A"), game.add_player("B")
    ts = game.turn_manager.turn_state
    ts.active_player_id, ts.phase, ts.step = a.id, Phase.PRECOMBAT_MAIN, Step.MAIN
    return game, a, b


def _card(game, player, name, zone=ZoneType.BATTLEFIELD, card_def=None):
    card_def = card_def or CARDS[name]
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


# One reader of a permanent's mana abilities: it reads Bloom Tender's "for
# each color" and Suspended Island's counter-held ability from rules text.

VIVID = "Vivid — {T}: For each color among permanents you control, add one mana of that color."


def _bloom_board():
    """Bloom Tender (green) beside a green and a blue permanent that make no mana."""
    game, a, _ = _game()
    tender = _card(game, a, "Bloom Tender")
    _card(game, a, "Grizzly Bears")
    _card(game, a, "Aquatic Alchemist")
    return game, a, tender


async def test_bloom_tender_taps_by_hand_for_each_colour_among_your_permanents():
    game, a, tender = _bloom_board()

    assert _offers(game, a, tender) == [("mana:0", VIVID)]
    added, pool = await _activate(game, a, tender, "mana:0")
    assert sorted(added) == ["G", "U"] and pool == ["G", "U"]


async def test_suspended_island_taps_for_two_blue_only_while_it_has_a_time_counter():
    game, a, _ = _game()
    island = _card(game, a, "Suspended Island")

    assert _offers(game, a, island) == []

    island.state.counters["time"] = 1
    assert _offers(game, a, island) == [("mana:0", "{T}: Add {U}{U}.")]
    assert await _activate(game, a, island, "mana:0") == (["U", "U"], ["U", "U"])


async def test_a_basic_land_type_taps_for_its_colour_when_the_text_does_not_say_so():
    game, a, _ = _game()
    forest = _card(game, a, "Forest", card_def=make_land(name="Forest", text="", subtypes={"Forest"}))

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
    game, a, tender = _bloom_board()

    assert _pays(game, a, "{G}{U}") == (True, True)
    assert tender.state.tapped
    assert game.mana_system.get_pool(a.id).total() == 0


def test_mana_a_source_makes_beyond_the_cost_goes_to_the_pool():
    game, a, tender = _bloom_board()

    assert _pays(game, a, "{G}") == (True, True)
    assert tender.state.tapped
    assert [unit.color.value for unit in game.mana_system.get_pool(a.id).mana] == ["U"]


def test_suspended_island_pays_two_blue_only_with_a_time_counter():
    game, a, _ = _game()
    island = _card(game, a, "Suspended Island")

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


def _paid(board, hand, cast):
    """What stays untapped, by name, when the first of ``hand`` so called is cast from these lands."""
    game, a, _ = _game()
    game.state.active_player = a.id
    lands = [_card(game, a, name) for name in board]
    held = [_card(game, a, name, ZoneType.HAND) for name in hand]
    card = next(c for c in held if c.name == cast)
    assert _pays(game, a, card.characteristics.mana_cost, for_card=card) == (True, True)
    return sorted(land.name for land in lands if not land.state.tapped)


def test_the_lands_leave_the_mana_another_card_of_the_hand_needs():
    """Reported 2026-12-24: Badgermole Cub took the only black mana from Requiting Hex, for the sake of what Soulstone Sanctuary
    does for {4}, which three lands never paid."""
    assert _paid(["Blooming Marsh", "Swamp", "Soulstone Sanctuary"], ["Badgermole Cub", "Requiting Hex"], "Badgermole Cub") == ["Swamp"]
    # Two others that need different lands: both can still be cast.
    lands = ["Forest", "Mountain", "Swamp", "Plains", "Forest"]
    assert _paid(lands, ["Badgermole Cub", "Requiting Hex", "Shock"], "Badgermole Cub") == ["Forest", "Mountain", "Swamp"]
    # What a land does besides is kept for as long as it can be paid.
    assert "Soulstone Sanctuary" in _paid(["Forest"] * 6 + ["Soulstone Sanctuary"], ["Badgermole Cub"], "Badgermole Cub")


def _awake(game, land, size):
    """A land that is a creature with haste, as earthbend makes one."""
    becomes_creature(land, game.state, power=size, toughness=size, keywords=["haste"], duration="while_on_battlefield")


@pytest.mark.parametrize("cost, board, tapped", [
    # A plain land first, then one that does something of its own, then creatures, the strongest last, a land after a creature.
    ("{1}", ["Promising Vein", "Llanowar Elves", "awake 6", "Forest"], ["Forest"]),
    ("{2}", ["Promising Vein", "Llanowar Elves", "awake 6", "Forest"], ["Forest", "Promising Vein"]),
    ("{G}", ["Ba Sing Se", "Llanowar Elves"], ["Ba Sing Se"]),
    ("{G}", ["awake 1", "Llanowar Elves"], ["Llanowar Elves"]),
    ("{G}", ["awake 3", "awake 1"], ["awake 1"]),
    ("{2}{G}", ["awake 6", "Ba Sing Se", "Forest", "Forest", "Promising Vein", "Llanowar Elves"], ["Ba Sing Se", "Forest", "Forest"]),
    # Badgermole Cub makes a creature's tap worth two: not even then does it pay what a land can pay.
    ("{1}", ["Badgermole Cub", "awake 1", "Ba Sing Se"], ["Ba Sing Se"]),
    # What a mana ability taps besides is what is missed least as well.
    ("{U}", ["Gene Pollinator", "Serra Angel", "Unholy Annex"], ["Gene Pollinator", "Unholy Annex"]),
])
def test_what_pays_by_itself_costs_the_player_least(cost, board, tapped):
    """Reported 2026-12-24: three times in one match a Forest awake as a 6/3 or a 12/3 with haste paid beside sleeping lands."""
    game, a, _ = _game()
    game.state.active_player = a.id
    laid = []
    for name in board:
        awake = name.startswith("awake ")
        laid.append(_card(game, a, "Forest" if awake else name))
        laid[-1].state.summoning_sickness = False
        if awake:
            _awake(game, laid[-1], int(name[-1]))
    assert _pays(game, a, cost) == (True, True)
    assert sorted(name for name, obj in zip(board, laid) if obj.state.tapped) == tapped


@pytest.mark.parametrize('floating, lands, hand, cast, left', [
    # Match 8e8c1b66505942d8, turn 4: {1}{G} took {B}{G} and left {G}, with three black cards in the hand.
    ('BGG', [], ['Bitter Triumph', 'Demon Wall', 'Unholy Annex'], 'Badgermole Cub', 'B'),
    ('GGB', [], ['Bitter Triumph'], 'Badgermole Cub', 'B'),
    ('BGG', [], ['Llanowar Elves'], 'Badgermole Cub', 'G'),
    # Bitter Triumph asks for more black, and only with the {G} kept can the Cub still be cast beside a Swamp.
    ('BGG', ['Swamp'], ['Bitter Triumph', 'Requiting Hex', 'Badgermole Cub'], 'Llanowar Elves', 'BG'),
    # A land pays the {G}, and what floats pays the rest: not the {B}.
    ('BR', ['Forest'], ['Bitter Triumph'], 'Badgermole Cub', 'B'),
])
def test_floating_mana_pays_with_what_the_hand_needs_least(floating, lands, hand, cast, left):
    game, a, _ = _game()
    game.state.active_player = a.id
    colours = {colour.value: colour for colour in ManaType}
    for name in lands:
        _card(game, a, name)
    for name in hand:
        _card(game, a, name, ZoneType.HAND)
    spell, pool = _card(game, a, cast, ZoneType.HAND), game.mana_system.get_pool(a.id)
    for colour in floating:
        pool.add(colours[colour])
    assert _pays(game, a, spell.characteristics.mana_cost, for_card=spell) == (True, True)
    assert ''.join(sorted(unit.color.value for unit in pool.mana)) == left


def test_a_second_spell_is_worth_a_small_creature_and_no_attacker():
    """Llanowar Elves pay for Badgermole Cub, and Requiting Hex keeps the only black mana; a land awake as a 4/4 does not."""
    def pays(size):
        game, a, _ = _game()
        game.state.active_player = a.id
        cub, _hex = _card(game, a, "Badgermole Cub", ZoneType.HAND), _card(game, a, "Requiting Hex", ZoneType.HAND)
        lands = [_card(game, a, name) for name in ("Swamp", "Forest", "Forest" if size else "Llanowar Elves")]
        lands[2].state.summoning_sickness = False
        if size:
            _awake(game, lands[2], size)
        assert _pays(game, a, cub.characteristics.mana_cost, for_card=cub) == (True, True)
        return [land.name for land in lands if land.state.tapped]

    assert pays(0) == ["Forest", "Llanowar Elves"]
    assert pays(4) == ["Swamp", "Forest"]


def test_once_the_blocks_are_made_a_creature_is_worth_no_more_than_a_land():
    """On their turn nothing tapped after the blocks is missed: it stands up again before it can attack."""
    game, a, b = _game()
    turn = game.turn_manager.turn_state
    game.state.active_player = turn.active_player_id = b.id
    elves, vein = _card(game, a, "Llanowar Elves"), _card(game, a, "Promising Vein")
    elves.state.summoning_sickness = False
    fights = game.mana_system._fights
    turn.phase, turn.step = Phase.COMBAT, Step.DECLARE_ATTACKERS
    assert (fights(elves, a.id), fights(vein, a.id)) == (1, 0)
    turn.step = Step.DECLARE_BLOCKERS
    assert fights(elves, a.id) == 0


def test_no_payment_takes_a_second_spell_that_another_would_leave():
    """Over the hands of played matches: whichever card is paid for, as many others can still be cast as after the best of all
    the ways to pay for it."""
    seen = 0
    for seed, decks in ((8, ("azorius_simulacrum_netdeck", "jeskai_control_netdeck")),
                        (17, ("golgari_midrange_netdeck", "sc32_2026_02_03_1st_mono_green_landfall_netdeck"))):
        match = registry.build_match(seed, *decks, *[registry.BOTS["random"](seed, deck) for deck in decks])
        game = match.game
        PORT.start(game)
        while (decision := PORT.decision(game)) is not None and game.state.turn_number < 24:
            if decision.kind == "main" and decision.seat == game.state.active_player and game.stack.is_empty():
                seen += _paid_as_well_as_can_be(game, decision.seat)
            PORT.apply(game, match.bots[decision.seat].decide(game, decision, PORT))
    assert seen > 20


def _paid_as_well_as_can_be(game, player: str) -> int:
    """Pays for each card of the hand that can be paid for, where that leaves a choice, and says how often it did."""
    mana, objects = game.mana_system, game.state.objects
    sources = [objects[s.land_id] for s in mana.get_untapped_mana_sources(player)]
    hand = [card for i in game.state.zones[f"hand_{player}"].objects if (card := objects[i]).characteristics.mana_cost]
    costs = {card.id: ManaCost.parse(card.characteristics.mana_cost) for card in hand}
    seen = 0

    def others(card, tapped) -> int:
        with supposing():
            for land in sources:
                land.state.tapped = land in tapped
            try:
                return sum(mana.can_cast(player, costs[c.id], max(1, costs[c.id].x_count), for_card=c) for c in hand if c is not card)
            finally:
                for land in sources:
                    land.state.tapped = False

    def pays(card, tapped) -> bool:
        with supposing():
            for land in sources:
                land.state.tapped = land not in tapped
            try:
                return mana.can_cast(player, costs[card.id], for_card=card)
            finally:
                for land in sources:
                    land.state.tapped = False

    for card in hand:
        if len(sources) > 9 or len(hand) < 2 or not mana.can_cast(player, costs[card.id], for_card=card):
            continue
        plan = mana._plan(player, mana.get_pool(player), costs[card.id], 0, card, kindest=True)
        ours = [objects[s.land_id] for s in plan.tapped]
        assert pays(card, ours)
        if len(ours) < len(sources):
            best = max(others(card, way) for way in combinations(sources, len(ours)) if pays(card, way))
            assert others(card, ours) == best, (card.name, [c.name for c in hand], [s.name for s in sources], [s.name for s in ours])
            seen += best > 0
    return seen
