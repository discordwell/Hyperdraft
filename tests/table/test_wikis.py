"""Every game's wiki, as the site builds it. This directory also runs against the compiled cores, where a number read off a
compiled class (`Def.mellow`) is "<attribute 'mellow' of 'Def' objects>" and stood like that in a rule (2026-12-23)."""

import re

import pytest

from src.server.routes.wiki import WIKI_GAMES, get_wiki, get_loader
from src.wiki import hints

NO_WORDS = re.compile(r"<[a-z]+ [^<>]*(?:'| at 0x)[^<>]*>|\{[A-Z_]{3,}\}")  # an object's own name, or a number nobody filled in


@pytest.mark.parametrize("game", sorted(WIKI_GAMES))
def test_a_wiki_says_words_and_numbers_only(game):
    said = get_wiki(game, get_loader()).model_dump_json()
    assert NO_WORDS.findall(said) == []


@pytest.mark.parametrize("game", sorted(WIKI_GAMES))
def test_hints_name_cards_and_decks_that_are_there(game):
    wiki = get_wiki(game, get_loader())
    if wiki.hints is None:
        pytest.skip("no hints yet")
    assert hints.faults(wiki, wiki.hints) == []
