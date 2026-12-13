"""Avatar: The Last Airbender cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.queries import get_power, get_toughness
from src.engine.types import ZoneType

TLA = "src.cards.avatar_tla"
FDN = "src.cards.foundations"

# A flyer whose Flying is printed only in its rules text, and a ground creature.
FLYER = (FDN, "Leonin Skyhunter")
GROUND = (FDN, "Bear Cub")


def _pt(obj, t):
    return get_power(obj, t.state), get_toughness(obj, t.state)


# --- Printed keywords read through has_ability (ENG-ZONE's readers) ---------

def test_air_nomad_legacy_pumps_a_printed_flyer_only():
    t = Table()
    t.card(TLA, "Air Nomad Legacy")
    flyer, bear = t.card(*FLYER), t.card(*GROUND)
    assert (_pt(flyer, t), _pt(bear, t)) == ((3, 3), (2, 2))


def test_momo_grows_when_a_printed_flyer_enters():
    t = Table()
    momo = t.card(TLA, "Momo, Friendly Flier")
    base = _pt(momo, t)
    t.enter(t.card(*GROUND, ZoneType.HAND))
    assert _pt(momo, t) == base
    t.enter(t.card(*FLYER, ZoneType.HAND))
    assert _pt(momo, t) == (base[0] + 1, base[1] + 1)
