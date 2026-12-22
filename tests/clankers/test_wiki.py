"""What the wiki and the board say in words is what the rules do."""
import json
from pathlib import Path

from src.wiki import clankers
from src.wiki.checks import proof_faults


def test_every_section_and_word_of_the_wiki_names_a_test_that_plays_it():
    assert proof_faults(clankers.build()) == []


def test_the_board_explains_a_word_as_the_wiki_does():
    page = Path(__file__).parents[2] / "frontend/src/table/games/clankers/terms.json"
    assert json.loads(page.read_text(encoding="utf-8")) == clankers.terms(), "python -m src.wiki.clankers > " + str(page)
