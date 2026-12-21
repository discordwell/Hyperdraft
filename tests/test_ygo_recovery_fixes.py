"""
Regression test for an engine bug found in the post-recovery code review of
the interceptor-fix campaign (src/engine/yugioh_helpers.py): get_ygo_atk /
get_ygo_def did not floor effective ATK/DEF at 0, so a monster drained below
0 ATK would HEAL the defender on a direct attack.

Run: pytest tests/test_ygo_recovery_fixes.py
"""

import copy
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pytest

from src.engine.game import Game
from src.engine.types import ZoneType
from src.engine.yugioh_helpers import get_ygo_atk
from src.cards.yugioh.beyond.kamigawa.samurai import HAND_OF_HONOR


def check(name: str, condition: bool, hint: str = ""):
    assert condition, f"{name}  ({hint})" if hint else name


def make_game():
    g = Game(mode="yugioh")
    p1 = g.add_player("p1")
    p2 = g.add_player("p2")
    return g, p1, p2


def place(g, card_def, player, zone=ZoneType.MONSTER_ZONE):
    return g.create_object(
        card_def.name, player.id, zone,
        copy.deepcopy(card_def.characteristics), card_def,
    )


def test_get_ygo_atk_floors_at_zero():
    """Fix 1 — get_ygo_atk floors effective ATK at 0 (robust to base ATK)."""
    g, p1, _ = make_game()
    m = place(g, HAND_OF_HONOR, p1)
    base = get_ygo_atk(m, g.state)
    check("baseline effective ATK is positive", base > 0, f"got {base}")

    # partial drain (stays positive) — no flooring should occur
    m.state.atk_bonus_eot = -(base // 2)
    check("partial drain does NOT floor",
          get_ygo_atk(m, g.state) == base - (base // 2),
          f"got {get_ygo_atk(m, g.state)}, expected {base - (base // 2)}")

    # over-drain below zero — must floor at 0, never negative
    m.state.atk_bonus_eot = -(base + 1000)
    check("over-drain floors at 0 (not negative)",
          get_ygo_atk(m, g.state) == 0,
          f"got {get_ygo_atk(m, g.state)}")


if __name__ == "__main__":
    raise SystemExit(pytest.main([__file__, "-q"]))
