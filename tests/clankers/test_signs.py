"""Every part carries a sign for what it does (`does.json` of the page), and its number is the card's."""
import json
import re
from pathlib import Path

from src.engine import clankers_core as C

PAGE = Path(__file__).parents[2] / "frontend/src/table/games/clankers"
SIGNS = json.loads((PAGE / "does.json").read_text(encoding="utf-8"))
PARTS = {name: c for name, c in C.catalog().items() if c.kind in C.PARTS}


def test_every_part_that_does_something_has_one_sign():
    assert set(SIGNS) == {name for name, c in PARTS.items() if C.says(c)}


def test_the_number_of_a_sign_is_in_the_words_of_its_card():
    words = {"0": r"nothing|no mount", "2": r"2|two|doubled"}
    for name, told in SIGNS.items():
        for n in re.findall(r"\d+", told):
            assert re.search(rf"\b({words.get(n, n)})\b", C.says(PARTS[name])), f"{name}: {told}"


def test_the_page_draws_every_sign_and_no_other_but_those_of_what_lies_ahead():
    drawn = set(re.findall(r"^  (\w+): <", (PAGE / "does.tsx").read_text(encoding="utf-8"), re.M))
    assert {told.split()[0] for told in SIGNS.values()} | {"open", "back", "end"} == drawn
