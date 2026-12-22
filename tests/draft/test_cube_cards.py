"""Every card of the cube, played."""
import pytest

from src.cards.cube import CUBE
from tests.draft import cube_black_red, cube_green_gold, cube_more, cube_white_blue  # noqa: F401  they fill CHECKS
from tests.draft.checks import CHECKS


@pytest.mark.parametrize("name", CUBE)
def test_a_card_does_what_it_prints(name):
    assert name in CHECKS, f"nobody has played {name}"
    CHECKS[name]()
