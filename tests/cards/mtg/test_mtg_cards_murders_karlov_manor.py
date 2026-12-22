"""Murders at Karlov Manor cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

MKM = "src.cards.murders_karlov_manor"
FDN = "src.cards.foundations"


def _graveyard(t, names, player=None):
    return [t.any_card(name, ZoneType.GRAVEYARD, player) for name in names]


@card_test(MKM, "Analyze the Pollen", text_sha="45b891584ac16d2fbb952d2cd01571ea39682ce4d78ea755ba1da75c51807e7d")
@covers("As an additional cost to cast this spell, you may collect evidence 8. "
        "(Exile cards with total mana value 8 or greater from your graveyard.)",
        "Search your library for a basic land card.",
        "If evidence was collected, instead search your library for a creature or land card.",
        "Reveal that card, put it into your hand, then shuffle.")
def test_analyze_the_pollen_finds_a_creature_when_evidence_was_collected():
    """Collecting evidence is a cast of its own; the graveyard cards it exiles
    are asked as it is cast."""
    # Evidence collected: a creature card can be found.
    t = Table()
    evidence = _graveyard(t, ["Craterhoof Behemoth"])  # mana value 8
    bear = t.card(FDN, "Bear Cub", ZoneType.LIBRARY)
    t.any_card("Forest", ZoneType.LIBRARY)
    pollen = t.card(MKM, "Analyze the Pollen", ZoneType.HAND)
    t.lands("Forest", 1)
    assert [la.description for la in t.offered(pollen)] == [
        "Cast Analyze the Pollen", "Cast Analyze the Pollen (collect evidence 8)"]
    t.cast(pollen, ability_id="hand:additional")
    offered = []
    with play(t.game):
        t.answer(lambda c: offered.extend(o["id"] for o in c.options) or [evidence[0].id])
    assert offered == [evidence[0].id] and evidence[0].zone == ZoneType.EXILE
    found = []
    with play(t.game):
        t.resolve(answers=[lambda c: found.extend(o.get("id", o) if isinstance(o, dict) else o
                                                   for o in c.options) or [bear.id]])
    assert bear.id in found and bear.zone == ZoneType.HAND

    # The plain cast: nothing is asked, and only a basic land is found.
    t = Table()
    _graveyard(t, ["Craterhoof Behemoth"])
    t.card(FDN, "Bear Cub", ZoneType.LIBRARY)
    forest = t.any_card("Forest", ZoneType.LIBRARY)
    pollen = t.card(MKM, "Analyze the Pollen", ZoneType.HAND)
    t.lands("Forest", 1)
    t.cast(pollen)
    assert t.state.pending_choice is None
    found = []
    with play(t.game):
        t.resolve(answers=[lambda c: found.extend(o.get("id", o) if isinstance(o, dict) else o
                                                   for o in c.options) or [forest.id]])
    assert found == [forest.id] and forest.zone == ZoneType.HAND

    # Too little in the graveyard: no evidence cast.
    t = Table()
    _graveyard(t, ["Bear Cub"])
    pollen = t.card(MKM, "Analyze the Pollen", ZoneType.HAND)
    t.lands("Forest", 1)
    assert [la.description for la in t.offered(pollen)] == ["Cast Analyze the Pollen"]


@card_test(MKM, "Deadly Cover-Up", text_sha="5a7f48c1219340ee41e3c3965bcfacfb82bda7dd59aa29264005be18647a29f0")
@covers("As an additional cost to cast this spell, you may collect evidence 6.",
        "Destroy all creatures.",
        "If evidence was collected, exile a card from an opponent's graveyard.",
        "Then search its owner's graveyard, hand, and library for any number of cards with that name and exile them.",
        "That player shuffles, then draws a card for each card exiled from their hand this way.")
def test_deadly_cover_up_with_evidence_exiles_every_card_of_the_name():
    t = Table()
    evidence = _graveyard(t, ["Craterhoof Behemoth"])  # mana value 8
    mine, theirs = t.card(FDN, "Bear Cub"), t.card(FDN, "Bear Cub", owner=t.opp)
    named = _graveyard(t, ["Shock"], t.opp)[0]
    in_hand = t.any_card("Shock", ZoneType.HAND, t.opp)
    in_library = t.any_card("Shock", ZoneType.LIBRARY, t.opp)
    for _ in range(2):
        t.any_card("Island", ZoneType.LIBRARY, t.opp)
    cover = t.card(MKM, "Deadly Cover-Up", ZoneType.HAND)
    t.lands("Swamp", 5)
    t.cast(cover, ability_id="hand:additional")  # "Cast Deadly Cover-Up (collect evidence 6)"
    with play(t.game):
        t.answer([evidence[0].id])
    assert evidence[0].zone == ZoneType.EXILE
    offered, found = [], []
    with play(t.game):
        t.resolve(answers=[lambda c: offered.extend(o["id"] for o in c.options) or [named.id],
                           lambda c: found.extend(o["id"] for o in c.options) or found])  # every copy found
    assert mine.zone == ZoneType.GRAVEYARD and theirs.zone == ZoneType.GRAVEYARD
    assert theirs.id in offered and named.id in offered and mine.id not in offered  # an opponent's graveyard
    assert sorted(found) == sorted([in_hand.id, in_library.id])
    assert all(c.zone == ZoneType.EXILE for c in (named, in_hand, in_library))
    assert [c.name for c in t.hand(t.opp)] == ["Island"]  # drew one for the Shock taken from the hand

    # Without evidence, it only destroys.
    t = Table()
    bear = t.card(FDN, "Bear Cub", owner=t.opp)
    shock = _graveyard(t, ["Shock"], t.opp)[0]
    cover = t.card(MKM, "Deadly Cover-Up", ZoneType.HAND)
    t.lands("Swamp", 5)
    assert [la.description for la in t.offered(cover)] == ["Cast Deadly Cover-Up"]  # nothing to collect
    t.cast(cover)
    assert t.state.pending_choice is None
    t.resolve()
    assert bear.zone == ZoneType.GRAVEYARD and shock.zone == ZoneType.GRAVEYARD


@card_test(MKM, "Deadly Cover-Up", text_sha="5a7f48c1219340ee41e3c3965bcfacfb82bda7dd59aa29264005be18647a29f0")
@covers("Then search its owner's graveyard, hand, and library for any number of cards with that name and exile them.",
        "That player shuffles, then draws a card for each card exiled from their hand this way.")
def test_deadly_cover_up_exiles_the_copies_its_caster_chooses_and_they_draw_for_those_from_their_hand():
    t = Table()
    evidence = _graveyard(t, ["Craterhoof Behemoth"])
    named = _graveyard(t, ["Shock"], t.opp)[0]
    kept, taken = t.any_card("Shock", ZoneType.HAND, t.opp), t.any_card("Shock", ZoneType.HAND, t.opp)
    in_library = t.any_card("Shock", ZoneType.LIBRARY, t.opp)
    for _ in range(3):
        t.any_card("Island", ZoneType.LIBRARY, t.opp)
    cover = t.card(MKM, "Deadly Cover-Up", ZoneType.HAND)
    t.lands("Swamp", 5)
    t.cast(cover, ability_id="hand:additional")
    t.answer([evidence[0].id])
    found = []
    with play(t.game):
        t.resolve(answers=[[named.id], lambda c: found.extend(o["id"] for o in c.options) or [taken.id, in_library.id]])
    assert sorted(found) == sorted([kept.id, taken.id, in_library.id])  # three copies found
    assert (taken.zone, in_library.zone, kept.zone) == (ZoneType.EXILE, ZoneType.EXILE, ZoneType.HAND)
    assert sorted(c.name for c in t.hand(t.opp)) == ["Island", "Shock"]  # drew one, for the one taken from the hand

    # A bot caster exiles every copy found.
    t = Table()
    t.game.priority_system.ai_players.add(t.you.id)
    _graveyard(t, ["Craterhoof Behemoth"])
    named = _graveyard(t, ["Shock"], t.opp)[0]
    copies = [t.any_card("Shock", ZoneType.HAND, t.opp), t.any_card("Shock", ZoneType.LIBRARY, t.opp)]
    t.any_card("Island", ZoneType.LIBRARY, t.opp)
    cover = t.card(MKM, "Deadly Cover-Up", ZoneType.HAND)
    t.lands("Swamp", 5)
    t.cast(cover, ability_id="hand:additional")
    t.resolve()
    assert all(c.zone == ZoneType.EXILE for c in [named] + copies)


def _opponents_turn(t):
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id


@card_test(MKM, "Lightning Helix", text_sha="47dd3b2148b209d3259999b82e16ed9ecc67ea0e39b5cc6dea61087e8b602a4c")
@covers("Lightning Helix deals 3 damage to any target and you gain 3 life.")
def test_lightning_helix_hits_the_target_it_was_cast_at_and_asks_no_other():
    """Its target is chosen as it is cast; it resolves with no choice asked
    (the kit fails on an unexpected one), at a creature and at a player."""
    t = Table()
    theirs, mine = t.card(FDN, "Bear Cub", owner=t.opp), t.card(FDN, "Bear Cub")
    t.lands("Mountain", 1)
    t.lands("Plains", 1)
    t.cast(t.card(MKM, "Lightning Helix", ZoneType.HAND), [theirs.id])
    with play(t.game):
        t.resolve()
    assert (theirs.zone, mine.zone) == (ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD)
    assert (t.life(), t.life(t.opp)) == (23, 20)

    t = Table()
    t.card(FDN, "Bear Cub", owner=t.opp)
    t.lands("Mountain", 1)
    t.lands("Plains", 1)
    t.cast(t.card(MKM, "Lightning Helix", ZoneType.HAND), [t.opp.id])
    with play(t.game):
        t.resolve()
    assert (t.life(), t.life(t.opp)) == (23, 17)


def _lies_against_a_bear(t, forests: int):
    """The opponent casts Bear Cub with ``forests`` Forests; you cast No More Lies at it."""
    _opponents_turn(t)
    bear = t.card(FDN, "Bear Cub", ZoneType.HAND, owner=t.opp)
    t.lands("Forest", forests, owner=t.opp)
    t.cast(bear, player=t.opp)
    t.lands("Plains", 1)
    t.lands("Island", 1)
    t.cast(t.card(MKM, "No More Lies", ZoneType.HAND), [bear.id])
    return bear


@card_test(MKM, "No More Lies", text_sha="2cdbeaf4ce882a9b6a5b8c970bccd08a6e7682bf2d48d78d0e6a58586e00f162")
@covers("Counter target spell unless its controller pays {3}.",
        "If that spell is countered this way, exile it instead of putting it into its owner's graveyard.")
def test_no_more_lies_counters_its_target_unless_paid_and_exiles_it():
    # The bear's controller cannot pay {3}: it is countered and exiled, and no target is asked again.
    t = Table()
    bear = _lies_against_a_bear(t, forests=2)
    with play(t.game):
        t.resolve()
    assert bear.zone == ZoneType.EXILE

    # They can pay and decline: countered and exiled.
    t = Table()
    bear = _lies_against_a_bear(t, forests=5)
    asked = []
    with play(t.game):
        t.resolve(answers=[lambda c: asked.append((c.player, [o["id"] for o in c.options])) or ["decline"]])
    assert asked == [(t.opp.id, ["pay", "decline"])]
    assert bear.zone == ZoneType.EXILE

    # They pay: the bear resolves.
    t = Table()
    bear = _lies_against_a_bear(t, forests=5)
    t.resolve(answers=[["pay"]])
    assert bear.zone == ZoneType.BATTLEFIELD
    assert sum(land.state.tapped for land in t.battlefield(t.opp) if land.name == "Forest") == 5


def test_no_more_lies_at_a_spell_that_cant_be_countered_leaves_it_to_its_graveyard():
    """Regression (the wave-6 closing; MTG-21's verifier): with Hexing Squelcher on the opponent's battlefield
    their Shock can't be countered, so No More Lies does nothing to it, and the Shock resolves into its owner's
    graveyard, not into exile."""
    t = Table()
    _opponents_turn(t)
    t.card("src.cards.lorwyn_eclipsed", "Hexing Squelcher", owner=t.opp)
    shock = t.any_card("Shock", ZoneType.HAND, owner=t.opp)
    t.lands("Mountain", 1, owner=t.opp)
    t.cast(shock, [t.you.id], player=t.opp)
    t.lands("Plains", 1)
    t.lands("Island", 1)
    t.cast(t.card(MKM, "No More Lies", ZoneType.HAND), [shock.id])
    t.resolve()
    assert shock.zone == ZoneType.GRAVEYARD
    assert t.life() == 18
