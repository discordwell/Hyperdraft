"""What pays for a spell of Magic when the table taps the lands by itself.

What a land may be tapped for by hand is shown in `tests/cards/mtg/test_mtg_cards_lands.py`. Here is the choice nobody sees until it
is wrong: which cards are tapped, and what is left for the rest of the hand."""
from __future__ import annotations

from itertools import combinations

import pytest

from src.ai.core.fork import fork
from src.ai.mtg import registry
from src.ai.mtg.port import PORT
from src.cards.interceptor_helpers import becomes_creature
from src.engine.mana import ManaCost, ManaType
from src.engine.steady import supposing
from src.engine.types import ZoneType
from tests.table.mtg_table import lay

COLOURS = {colour.value: colour for colour in ManaType}


def pay(board, cost, hand=(), floating="", graveyard=()):
    """(what was tapped, what still floats) after ``cost``, or None when it cannot be paid. A cost is written out, or is a card of
    the hand. "awake 6" is a Forest that was made a 6/6 with haste."""
    laid = [("Forest" if name.startswith("awake ") else name, how) for name, how in (b if isinstance(b, tuple) else (b, {}) for b in board)]
    game, you, _ = lay({"board": laid, "hand": list(hand), "graveyard": list(graveyard)}, {})
    objects = game.state.objects
    lands = [objects[i] for i in game.state.zones["battlefield"].objects if objects[i].controller == you]
    for name, land in zip(board, lands):
        if str(name).startswith("awake "):
            becomes_creature(land, game.state, power=int(name[-1]), toughness=int(name[-1]), keywords=["haste"], duration="while_on_battlefield")
    mana, pool = game.mana_system, game.mana_system.get_pool(you)
    for colour in floating:
        pool.add(COLOURS[colour])
    card = next((objects[i] for i in game.state.zones[f"hand_{you}"].objects if objects[i].name == cost), None)
    price = ManaCost.parse(card.characteristics.mana_cost if card else cost)
    can = mana.can_cast(you, price, for_card=card)
    assert mana.pay_cost(you, price, for_card=card) == can, "it is offered exactly when it can be paid"
    tapped = sorted(str(name) for name, land in zip(board, lands) if land.state.tapped)
    if not can:
        assert not tapped and pool.total() == len(floating), "what was not paid took nothing"
        return None
    return tapped, "".join(sorted(unit.color.value for unit in pool.mana))


# Each was offered and could not be paid, or could be paid and was not offered (2026-12-12 to 2026-12-14).
@pytest.mark.parametrize("board, cost, how", [
    (["Floodfarm Verge", "Mountain"], "{U}", None),                             # "only if you control a Plains or an Island"
    (["Floodfarm Verge", "Plains"], "{W}{U}", (["Floodfarm Verge", "Plains"], "")),
    ([("Llanowar Elves", {"sick": True})], "{G}", None),                        # it came this turn
    (["Gene Pollinator"], "{U}", None),                                         # it taps another permanent beside itself
    (["Gene Pollinator", "Forest"], "{G}{U}", None),                            # and that one does not pay as well
    (["Gene Pollinator", "Forest", "Island"], "{U}{B}", (["Forest", "Gene Pollinator", "Island"], "")),
    (["Badgermole Cub", "Llanowar Elves"], "{G}", (["Llanowar Elves"], "G")),   # a creature adds one more beside the Cub
    (["Overgrown Tomb", "Forest"], "{B}{G}", (["Forest", "Overgrown Tomb"], "")),
])
def test_what_is_offered_can_be_paid(board, cost, how):
    assert pay(board, cost) == how


@pytest.mark.parametrize("cost, board, tapped", [
    # A plain land first, then one that does something of its own, then creatures, the strongest last.
    ("{1}", ["Promising Vein", "Llanowar Elves", "awake 6", "Forest"], ["Forest"]),
    ("{2}", ["Promising Vein", "Llanowar Elves", "awake 6", "Forest"], ["Forest", "Promising Vein"]),
    ("{G}", ["awake 1", "Llanowar Elves"], ["Llanowar Elves"]),
    ("{G}", ["awake 3", "awake 1"], ["awake 1"]),
    ("{2}{G}", ["awake 6", "Ba Sing Se", "Forest", "Forest", "Promising Vein", "Llanowar Elves"], ["Ba Sing Se", "Forest", "Forest"]),
    ("{1}", ["Badgermole Cub", "awake 1", "Ba Sing Se"], ["Ba Sing Se"]),
])
def test_what_pays_by_itself_costs_the_player_least(cost, board, tapped):
    """Reported 2026-12-24: three times in one match a Forest awake as a 6/3 or a 12/3 with haste paid beside sleeping lands."""
    assert pay(board, cost)[0] == tapped


@pytest.mark.parametrize("board, hand, cast, tapped", [
    (["Blooming Marsh", "Swamp", "Soulstone Sanctuary"], ["Badgermole Cub", "Requiting Hex"], "Badgermole Cub", ["Blooming Marsh", "Soulstone Sanctuary"]),
    (["Forest", "Mountain", "Swamp", "Plains", "Forest"], ["Badgermole Cub", "Requiting Hex", "Shock"], "Badgermole Cub", ["Forest", "Plains"]),
    # A small creature pays so that a second spell can be cast; one that attacks for four does not.
    (["Swamp", "Forest", "Llanowar Elves"], ["Badgermole Cub", "Requiting Hex"], "Badgermole Cub", ["Forest", "Llanowar Elves"]),
    (["Swamp", "Forest", "awake 4"], ["Badgermole Cub", "Requiting Hex"], "Badgermole Cub", ["Forest", "Swamp"]),
])
def test_the_lands_leave_the_mana_another_card_of_the_hand_needs(board, hand, cast, tapped):
    """Reported 2026-12-24: Badgermole Cub took the only black mana from Requiting Hex, for the sake of what Soulstone Sanctuary
    does for {4}, which three lands never paid."""
    assert pay(board, cast, hand)[0] == tapped


@pytest.mark.parametrize("floating, board, hand, cast, left", [
    ("BGG", [], ["Bitter Triumph", "Demon Wall", "Unholy Annex", "Badgermole Cub"], "Badgermole Cub", "B"),
    ("BGG", [], ["Llanowar Elves", "Badgermole Cub"], "Badgermole Cub", "G"),
    ("BR", ["Forest"], ["Bitter Triumph", "Badgermole Cub"], "Badgermole Cub", "B"),
])
def test_floating_mana_pays_with_what_the_hand_needs_least(floating, board, hand, cast, left):
    """Match 8e8c1b66505942d8, turn 4 (2026-12-24): {1}{G} took {B}{G} and left {G}, with three black cards in the hand."""
    assert pay(board, cast, hand, floating)[1] == left


def test_no_payment_takes_a_second_spell_that_another_would_leave():
    """The same over the hands of two played matches: whichever card is paid for, as many others can still be cast as after the best of
    all the ways to pay for it."""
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
    assert seen > 9, "hands in which it matters"


def _paid_as_well_as_can_be(game, player: str) -> int:
    """Pays for each card of the hand where that leaves a choice, and says how often it did."""
    mana, objects = game.mana_system, game.state.objects
    sources = [objects[s.land_id] for s in mana.get_untapped_mana_sources(player)]
    hand = [card for i in game.state.zones[f"hand_{player}"].objects if (card := objects[i]).characteristics.mana_cost]
    costs = {card.id: ManaCost.parse(card.characteristics.mana_cost) for card in hand}

    def castable(cards, tapped) -> int:
        with supposing():
            for land in sources:
                land.state.tapped = land in tapped
            try:
                return sum(mana.can_cast(player, costs[c.id], max(1, costs[c.id].x_count), for_card=c) for c in cards)
            finally:
                for land in sources:
                    land.state.tapped = False

    seen = 0
    for card in hand:
        if len(sources) > 9 or len(hand) < 2 or not mana.can_cast(player, costs[card.id], for_card=card):
            continue
        paid = fork(game)
        assert paid.mana_system.pay_cost(player, costs[card.id], for_card=paid.state.objects[card.id])
        ours = [land for land in sources if paid.state.objects[land.id].state.tapped]
        rest = [c for c in hand if c is not card]
        best = max((castable(rest, way) for way in combinations(sources, len(ours))
                    if castable([card], [s for s in sources if s not in way])), default=0)
        assert castable(rest, ours) == best, (card.name, [c.name for c in rest], [s.name for s in sources], [s.name for s in ours])
        seen += best > 0 and len(ours) < len(sources)
    return seen
