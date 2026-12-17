"""Lost Caverns of Ixalan cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

LCI = "src.cards.lost_caverns_ixalan"
FDN = "src.cards.foundations"


@card_test(LCI, "Promising Vein", text_sha="eb72b443a81e17b7f6d0ab733527f8b02f40c7f0e3bebd56fa9fb6b9d9797d46")
@covers("{T}: Add {C}.",
        "{1}, {T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.")
def test_promising_vein_taps_for_colourless_and_cracks_for_a_basic():
    t = Table()
    vein = t.card(LCI, "Promising Vein")
    t.lands("Forest", 1)
    basic = t.any_card("Forest", ZoneType.LIBRARY)
    t.any_card("Rockface Village", ZoneType.LIBRARY)  # not basic
    assert "Activate Promising Vein: {T}: Add {C}." in [la.description for la in t.offered(vein)]
    t.activate(vein, "Search")
    offered = []
    with play(t.game):
        t.resolve(answers=[lambda c: offered.extend(o.get("id") if isinstance(o, dict) else o for o in c.options) or [basic.id]])
    assert offered == [basic.id]
    assert vein.zone == ZoneType.GRAVEYARD and (basic.zone, basic.state.tapped) == (ZoneType.BATTLEFIELD, True)


@card_test(LCI, "Get Lost", text_sha="0c27ff2b12352d3174239785f59e5d6dd8958b7dde11a62dc9a3c74a74348ede")
@covers("Destroy target creature, enchantment, or planeswalker.")
def test_get_lost_destroys_the_target_it_was_cast_at_and_asks_no_other():
    t = Table()
    theirs, mine = t.card(FDN, "Bear Cub", owner=t.opp), t.card(FDN, "Bear Cub")
    t.lands("Plains", 2)
    t.cast(t.card(LCI, "Get Lost", ZoneType.HAND), [theirs.id])
    with play(t.game):
        t.resolve()
    assert (theirs.zone, mine.zone) == (ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD)


@card_test(LCI, "Bitter Triumph", text_sha="7048fa12b41a3aca65c2ea5021642119ba87490b1bd1f7083de85d6e110bcbf3")
@covers("As an additional cost to cast this spell, discard a card or pay 3 life.",
        "Destroy target creature or planeswalker.")
def test_bitter_triumph_pays_its_cost_as_it_is_cast_and_destroys_its_target():
    def cost(word):
        return lambda c: [o["id"] for o in c.options if word in o["label"].lower()]

    # Discard a card.
    t = Table()
    theirs, mine = t.card(FDN, "Bear Cub", owner=t.opp), t.card(FDN, "Bear Cub")
    island = t.any_card("Island", ZoneType.HAND)
    t.lands("Swamp", 2)
    t.cast(t.card(LCI, "Bitter Triumph", ZoneType.HAND), [theirs.id])
    with play(t.game):
        t.answer(cost("discard"), [island.id])
    assert island.zone == ZoneType.GRAVEYARD
    with play(t.game):
        t.resolve()
    assert (theirs.zone, mine.zone, t.life()) == (ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD, 20)

    # Pay 3 life.
    t = Table()
    theirs = t.card(FDN, "Bear Cub", owner=t.opp)
    t.any_card("Island", ZoneType.HAND)
    t.lands("Swamp", 2)
    t.cast(t.card(LCI, "Bitter Triumph", ZoneType.HAND), [theirs.id])
    t.answer(cost("life"))
    t.resolve()
    assert (theirs.zone, t.life()) == (ZoneType.GRAVEYARD, 17)


@card_test(LCI, "Get Lost", text_sha="0c27ff2b12352d3174239785f59e5d6dd8958b7dde11a62dc9a3c74a74348ede")
@covers('Its controller creates two Map tokens. (They\'re artifacts with "{1}, {T}, Sacrifice this token: Target '
        'creature you control explores. Activate only as a sorcery.")')
def test_get_losts_maps_are_tokens_whose_ability_makes_a_creature_explore():
    from src.engine.types import CardType

    t = Table()
    theirs = t.card(FDN, "Bear Cub", owner=t.opp)
    t.lands("Plains", 2)
    t.cast(t.card(LCI, "Get Lost", ZoneType.HAND), [theirs.id])
    with play(t.game):
        t.resolve()
    maps = [o for o in t.battlefield() if o.name == "Map"]
    assert len(maps) == 2 and all(m.controller == t.opp.id and m.state.is_token for m in maps)
    assert all(CardType.ARTIFACT in m.characteristics.types and m.characteristics.subtypes == {"Map"} for m in maps)
    assert [la for m in maps for la in t.offered(m, player=t.opp)] == []  # not on your turn: a sorcery's timing

    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    scout = t.card(FDN, "Bear Cub", owner=t.opp)
    plains = t.lands("Plains", 2, owner=t.opp)
    forest = t.any_card("Forest", ZoneType.LIBRARY, t.opp)  # a land on top: to the hand
    t.activate(maps[0], "explores", [scout.id], player=t.opp)
    assert maps[0].zone == ZoneType.GRAVEYARD and maps[0].state.tapped and plains[0].state.tapped
    t.resolve()
    assert forest.zone == ZoneType.HAND and not scout.state.counters.get("+1/+1")

    shock = t.any_card("Shock", ZoneType.LIBRARY, t.opp)  # a nonland on top: a counter, and it may go
    t.activate(maps[1], "explores", [scout.id], player=t.opp)
    asked = []
    t.resolve(answers=[lambda c: asked.append((c.player, [o["id"] for o in c.options])) or ["graveyard"]])
    assert asked == [(t.opp.id, ["top", "graveyard"])]
    assert scout.state.counters.get("+1/+1") == 1 and shock.zone == ZoneType.GRAVEYARD
