"""A Hearthstone card or Hero Power takes the target, option and place the move names.

Regression tests (each failed at ce560a848): Fireblast and Lesser Heal ignored
the target they were sent; Slam, Cruel Taskmaster and the other cards that
named a target hit one of their own choosing, at random or by their own rule;
every Choose One card picked its own option; a minion always landed at the
right end of the board; Cinder Lance, Ice Shackle and Zoltraak Bolt opened a
dialog where their text names the highest-Attack enemy minion.
"""

from __future__ import annotations

from src.cards.hearthstone import classic
from src.engine.hearthstone_play import use_hero_power
from src.engine.types import ZoneType

from tests.test_hearthstone_play import _game, _make, _set_mana


# --- R6. Fireblast and Lesser Heal ------------------------------------------------------------

def test_fireblast_and_lesser_heal_take_their_target():
    game, a, b = _game(("Mage", "Priest"))
    yeti = _make(game, classic.CHILLWIND_YETI, b.id, ZoneType.BATTLEFIELD)
    _set_mana(a, 2)

    assert use_hero_power(game, a.id, yeti.id).ok
    assert yeti.state.damage == 1
    assert b.life == 30

    game, a, b = _game(("Priest", "Mage"))
    hurt = _make(game, classic.CHILLWIND_YETI, a.id, ZoneType.BATTLEFIELD)
    hurt.state.damage = 3
    a.life = 20
    _set_mana(a, 2)

    assert use_hero_power(game, a.id, hurt.id).ok
    assert hurt.state.damage == 1
    assert a.life == 20

