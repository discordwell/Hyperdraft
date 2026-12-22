"""What the wiki and the introduction of Cats say, held against the rules the match runs on."""
from __future__ import annotations

import json
from pathlib import Path

from src.engine import cat_house as E

SCREEN = Path(__file__).parents[2] / "frontend/src/table/games/cats"


def test_the_introduction_shows_the_numbers_of_the_rules():
    assert json.loads((SCREEN / "rules.json").read_text(encoding="utf-8")) == {
        "rounds": E.ROUNDS, "hand": E.HAND, "couch": 1, "sunbeam": E.SUN_POINTS, "bowl": E.BOWL_POINTS, "holds": E.BOWL_HOLDS, "sick": E.SICK_POINTS}
