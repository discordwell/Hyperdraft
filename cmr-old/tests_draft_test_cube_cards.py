"""Every card of the cube, played."""
import pytest

from src.cards.cube import CUBE
from src.engine.draft_core import card_named, moves
from tests.draft import cube_black_red, cube_green_gold, cube_more, cube_white_blue  # noqa: F401  they fill CHECKS
from tests.draft.checks import CHECKS
from tests.draft.scene import Scene


@pytest.mark.parametrize("name", CUBE)
def test_a_card_does_what_it_prints(name):
    assert name in CHECKS, f"nobody has played {name}"
    CHECKS[name]()


def test_the_weakest_creature_that_makes_mana_pays_first():
    """What pays by itself takes what a fight misses least (Magic's awake land that paid, 2026-12-24)."""
    for grown, small in (("Llanowar Elves", "Alloy Myr"), ("Alloy Myr", "Llanowar Elves")):
        s = Scene(mine=[f"{grown}+2", small], hand=["Elvish Visionary"], colours="G", lands=1).cast("Elvish Visionary")
        assert s.obj(small).tapped and not s.obj(grown).tapped


def test_what_taps_itself_for_its_ability_pays_none_of_the_mana():
    """Rishkar lets a creature with a counter be tapped for {G}: not for an ability that taps it already."""
    tappers = [(name, n, act) for name in CUBE for n, act in enumerate(card_named(name).acts) if act.tap and act.cost.value and act.zone == "bf"]
    assert {"Cemetery Reaper", "Imperious Perfect", "Hangarback Walker", "Abzan Falconer"} <= {name for name, _, _ in tappers}
    for name, n, act in tappers:
        colour = next((c for pip in act.cost.pips for c in pip), "G")
        for lands in (act.cost.value - 1, act.cost.value):
            s = Scene(mine=[f"{name}+1", "Rishkar, Peema Renegade"], grave=["Soul Warden"], colours=colour, lands=lands)
            offered = any(m[:3] == ("act", s.id(name), n) for m in moves(s.g))
            assert offered == (lands == act.cost.value), f"{name} with {lands} lands"
