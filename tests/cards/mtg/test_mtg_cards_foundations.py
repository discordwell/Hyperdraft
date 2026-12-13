"""Foundations cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.queries import get_power, get_toughness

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
