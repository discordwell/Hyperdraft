"""What the wiki and the board say in words is what the rules do."""
import json
from pathlib import Path

from src.wiki import clankers
from src.wiki.checks import proof_faults


def test_every_section_and_word_of_the_wiki_names_a_test_that_plays_it():
    assert proof_faults(clankers.build()) == []


def test_the_page_says_the_words_and_numbers_of_the_wiki():
    page = Path(__file__).parents[2] / "frontend/src/table/games/clankers/said.json"
    assert json.loads(page.read_text(encoding="utf-8")) == clankers.said(), "python -m src.wiki.clankers > " + str(page)
