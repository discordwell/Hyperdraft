"""Every game's wiki, as the site builds it. This directory also runs against the compiled cores, where a number read off a
compiled class (`Def.mellow`) is "<attribute 'mellow' of 'Def' objects>" and stood like that in a rule (2026-12-23)."""

import json
import re

import pytest

from src.server.routes.wiki import WIKI_GAMES, entries_text, get_entries, get_wiki, get_loader
from src.wiki import entries, hints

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


@pytest.mark.parametrize("game", sorted(WIKI_GAMES))
def test_the_file_for_every_games_wiki_leads_where_it_says(game):
    made = json.loads(get_entries(game).body)
    assert entries.faults(made) == []
    assert made["cards"] and made["decks"] and made["words"] and made["signs"] and made["asks"]
    signs = {s["sign"] for s in made["signs"]}  # "Put it on a [Pidgeotto]", which is in no deck and so in no wiki (2026-12-24)
    assert game == "clankers" or not {(a["q"], m) for a in made["asks"] for m in re.findall(r"(?<!\[)\[[^\[\]|]+\](?!\])", a["q"] + a["a"]) if m not in signs}
    said = get_wiki(game, get_loader()).hints
    assert len(entries.STEPS[game]) == len(said.play)  # a line that is added needs its heading (src/wiki/steps.json)
    assert [s for part in made["how"].values() for s in part if not s["head"]] == []
    tabs = [s["pic"] for s in made["sections"].values()]
    assert len(set(tabs)) == len(tabs) == 5  # how, cards, decks, words, hints: each has its own picture on the shelf
    assert 2 <= len({kind for c in made["cards"] for kind in c["does"]}) <= 14  # they stand as buttons in one row
    # Every line of src/wiki/signs.json meets something: a sign of the chapter, a heading, a word.
    said, signs = entries.SIGNS[game], made["signs"]
    assert {name for name, *_ in said["signs"].values() if name} <= {s["name"] for s in signs}
    assert {u for _, *under in said["signs"].values() for u in under} | set(said.get("under", {}).values()) <= {s["under"] for s in signs}
    words = {w["id"]: w for w in made["words"]}
    assert {id: words[id].get("sign") for id in said["words"]} == said["words"]
    assert all(words[id]["shows"] in {f"c:{c['id']}" for c in made["cards"]} for id in said.get("shows", {}))


def test_the_hints_are_found_as_questions_and_a_cost_in_signs_has_a_number():
    made = json.loads(get_entries("mtg").body)
    asks = {a["q"]: a for a in made["asks"]}
    assert "mulligan" in asks["How does a match begin?"]["also"] and "draw 7 new ones" in asks["How does a match begin?"]["a"]
    assert asks["Spending Get Lost on the first small creature?"]["on"] == "c:get-lost"
    assert asks["Can I take a move back?"]["on"] == "u:turn"  # the table's own answer, in every game
    cards = {c["name"]: c["tiers"][0] for c in made["cards"]}
    assert cards["Shock"]["worth"] == 1 and "worth" not in cards["Mountain"]
    assert entries._worth("{X}{R/G}{2}") == 3 and entries._worth("1 wood, 2 stone") == 3 and entries._worth("4") is None


def test_a_word_in_a_decks_name_or_in_a_sign_is_no_link():
    made = json.loads(get_entries("cats").body)
    couch = next(p for p in made["plans"] if p["name"] == "Take the couch and keep it")["text"][0]
    assert couch.startswith("In Couch Empire each cat on your [[t:couch|couch]] makes")
    robot = next(p for p in json.loads(get_entries("clankers").body)["pages"] if p["id"] == "signs")["text"][1]
    assert "[slot weapon]" in robot and "[[t:mounts|mounts]]" in robot


def test_a_card_called_by_an_everyday_word_is_no_link_where_the_word_is_meant():
    """"[Nobody] attacks in the first turn of the match" led to a creature of Kindling (2026-12-24)."""
    linked = lambda game: set(re.findall(r"\[\[c:[^|]*\|([a-z][^\]]*)\]\]", entries_text(game)))
    assert not linked("kindling") | linked("hearthstone")
    assert linked("minecraft") == {"torch", "torches", "wall", "walls"}, "those are the things themselves"
    assert "Nobody]] attacks" not in entries_text("kindling") and "[[t:grow|Grows]] into [[c:nobody|Nobody]]" in entries_text("kindling")


def test_the_chapter_of_signs_is_a_list_of_signs():
    signs = {s["sign"]: {k: v for k, v in s.items() if k != "looks"} for s in json.loads(get_entries("kindling").body)["signs"]}  # `looks`: words to find it by
    assert signs["{claw}"] == {"sign": "{claw}", "name": "Claw", "line": "Its attacks do 1 more damage.", "under": "Haunts", "to": "t:haunt-claw"}
    assert signs["{heart 7}"] == {"sign": "{heart 7}", "name": "Its health", "line": "On a creature: its health", "under": "On a creature"}


def test_the_wiki_of_scp_says_whose_world_it_is_and_under_what_licence():
    credits = next(p for p in json.loads(get_entries("scp").body)["pages"] if p["id"] == "credits")
    assert "SCP Wiki" in credits["text"][0] and "CC BY-SA 3.0" in credits["text"][0]
