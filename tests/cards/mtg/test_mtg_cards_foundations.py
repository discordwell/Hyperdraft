"""Foundations cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.queries import get_power, get_toughness
from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

FDN = "src.cards.foundations"
TLA = "src.cards.avatar_tla"

# A flyer whose Flying is printed only in its rules text, and a ground creature.
FLYER = (FDN, "Leonin Skyhunter")
GROUND = (FDN, "Bear Cub")


def _pt(obj, t):
    return get_power(obj, t.state), get_toughness(obj, t.state)


# --- Printed keywords read through has_ability (ENG-ZONE's readers) ---------

def test_empyrean_eagle_pumps_other_printed_flyers_only():
    t = Table()
    eagle = t.card(FDN, "Empyrean Eagle")
    flyer, bear = t.card(*FLYER), t.card(*GROUND)
    assert (_pt(flyer, t), _pt(bear, t), _pt(eagle, t)) == ((3, 3), (2, 2), (2, 3))


def test_two_flyer_lords_on_one_battlefield_each_see_printed_flying():
    # Each lord's P/T query asks has_ability, which walks the live abilities
    # queries; neither lord's filter runs for an abilities probe.
    t = Table()
    eagle = t.card(FDN, "Empyrean Eagle")
    t.card(TLA, "Air Nomad Legacy")
    flyer, bear = t.card(*FLYER), t.card(*GROUND)
    assert _pt(flyer, t) == (4, 4)  # +1/+1 from each
    assert _pt(eagle, t) == (3, 4)  # a 2/3: Air Nomad Legacy's alone
    assert _pt(bear, t) == (2, 2)


# --- Cards wired by MTG-6 ------------------------------------------------------

@card_test(FDN, "Soul-Guide Lantern", text_sha="1b2bcecda3ffe785e74d4d279b5356a914d9b68eaec1df32b6153f5db9cba72b")
@covers("When this artifact enters, exile target card from a graveyard.",
        "{T}, Sacrifice this artifact: Exile each opponent's graveyard.",
        "{1}, {T}, Sacrifice this artifact: Draw a card.")
def test_soul_guide_lantern_exiles_graveyard_cards_or_cycles():
    t = Table()
    theirs = [t.any_card("Mountain", ZoneType.GRAVEYARD, owner=t.opp) for _ in range(3)]
    lantern = t.card(FDN, "Soul-Guide Lantern", ZoneType.HAND)
    t.lands("Plains", 1)
    t.cast(lantern)
    with play(t.game):
        t.resolve(answers=[[theirs[0].id]])
    assert theirs[0].zone == ZoneType.EXILE and lantern.zone == ZoneType.BATTLEFIELD
    with play(t.game):
        t.activate(lantern, "Exile each opponent's graveyard")
        t.resolve()
    assert all(c.zone == ZoneType.EXILE for c in theirs) and lantern.zone == ZoneType.GRAVEYARD

    t = Table()
    t.any_card("Island", ZoneType.LIBRARY)
    lantern = t.card(FDN, "Soul-Guide Lantern")
    t.lands("Plains", 1)
    with play(t.game):
        t.activate(lantern, "Draw a card")
        t.resolve()
    assert len(t.hand()) == 1 and lantern.zone == ZoneType.GRAVEYARD
