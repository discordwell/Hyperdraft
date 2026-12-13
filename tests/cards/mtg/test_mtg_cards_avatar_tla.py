"""Avatar: The Last Airbender cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.queries import get_power, get_toughness
from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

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


# --- Cards wired by MTG-6 ------------------------------------------------------

@card_test(TLA, "Aang's Iceberg", text_sha="e800edb94abb7d6e85a3a318330b0fac5a7a789707858ae0090f9cdf5a6b52aa")
@covers("When this enchantment enters, exile up to one other target nonland permanent until this enchantment leaves the battlefield.",
        "Waterbend {3}: Sacrifice this enchantment.",
        "If you do, scry 2. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)")
def test_aangs_iceberg_exiles_until_it_leaves_and_waterbends_itself_away():
    t = Table()
    bear = t.card(*GROUND, owner=t.opp)
    for name in ("Island", "Swamp", "Forest"):
        t.any_card(name, ZoneType.LIBRARY)
    iceberg = t.card(TLA, "Aang's Iceberg", ZoneType.HAND)
    t.lands("Plains", 6)
    t.cast(iceberg)
    offered = []
    with play(t.game):
        t.resolve(answers=[lambda choice: offered.extend(o["id"] for o in choice.options) or [bear.id]])
    assert offered == [bear.id]  # nonland, other than the Iceberg
    assert (iceberg.zone, bear.zone) == (ZoneType.BATTLEFIELD, ZoneType.EXILE)

    top = [o.id for o in t.library()][:2]
    t.activate(iceberg, "Waterbend {3}")
    with play(t.game):
        t.resolve(answers=[[top[0]]])  # scry 2: the top card goes to the bottom
    assert iceberg.zone == ZoneType.GRAVEYARD
    assert (bear.zone, bear.controller) == (ZoneType.BATTLEFIELD, t.opp.id)
    assert [o.id for o in t.library()][-1] == top[0]
