"""Every game's wiki, as the site builds it. This directory also runs against the compiled cores. Each test names its bug or promise (December 2026)."""
from __future__ import annotations

import json
import re
from collections import Counter

import pytest

from src.server.routes.wiki import WIKI_GAMES, entries_text, get_entries, get_loader, get_wiki
from src.wiki import entries, hints

GAMES = sorted(WIKI_GAMES)
NO_WORDS = re.compile(r"<[a-z]+ [^<>]*(?:'| at 0x)[^<>]*>|\{[A-Z_]{3,}\}")  # an object's own name, or a number nobody filled in


# 23: a number read off a compiled class is "<attribute 'mellow' of 'Def' objects>", and stood like that in a rule. And every hint names cards and
# decks that there are. 23: Kindling's Wake and Lullaby had one painting between them, and nobody could tell them apart in a hand.
@pytest.mark.parametrize("game", GAMES)
def test_a_wiki_says_words_its_hints_name_what_there_is_and_no_two_cards_share_a_painting(game):
    wiki = get_wiki(game, get_loader())
    type(wiki).model_validate(wiki.model_dump())  # as the route sends it: Kindling's answered 500 (2026-12-28)
    assert NO_WORDS.findall(wiki.model_dump_json()) == []
    assert hints.faults(wiki, wiki.hints) == []
    painted = Counter(art for art, _ in {(str(card.art), card.key.name) for card in wiki.cards if card.art})
    assert painted and [art for art, n in painted.items() if n > 1] == []


# Whatever a game's wiki points at is there: every link, every sign. 24: "Put it on a [Pidgeotto]", which is in no deck and so in no wiki.
@pytest.mark.parametrize("game", GAMES)
def test_every_games_wiki_leads_where_it_says(game):
    made = json.loads(get_entries(game).body)
    assert entries.faults(made) == []
    assert made["cards"] and made["decks"] and made["words"] and made["signs"] and made["asks"] and all(s["head"] for part in made["how"].values() for s in part)
    assert [p["name"] for p in made["plans"] if not p.get("begins")] == [], "each way to win has the cards it begins with beside it: one stood on an empty sheet (2026-12-29)"
    signs = {s["sign"] for s in made["signs"]}
    assert game == "clankers" or not {(a["q"], m) for a in made["asks"] for m in re.findall(r"(?<!\[)\[[^\[\]|]+\](?!\])", a["q"] + a["a"]) if m not in signs}


# 24: "[Nobody] attacks in the first turn of the match" led to a creature of Kindling.
def test_a_card_called_by_an_everyday_word_is_no_link_where_the_word_is_meant():
    linked = lambda game: re.findall(r"\[\[c:[^|]*\|[a-z][^\]]*\]\]", entries_text(game))
    assert not linked("kindling") + linked("hearthstone") and "Nobody]] attacks" not in entries_text("kindling")
    assert "|Nobody]]" in entries_text("kindling"), "the creature itself is one"


# The licence of the SCP Wiki asks for it.
def test_the_wiki_of_scp_says_whose_world_it_is_and_under_what_licence():
    credits = next(p for p in json.loads(get_entries("scp").body)["pages"] if p["id"] == "credits")
    assert "SCP Wiki" in credits["text"][0] and "CC BY-SA 3.0" in credits["text"][0]
