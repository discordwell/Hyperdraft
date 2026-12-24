"""A sentence that says "only", "every", "no" or "never" of a game's cards is held against the cards themselves.

Two strangers found sixteen that were not true (2026-12-24): "Only a Fluffy cat comes home when it loses" (Crumpet does too), "One in each of your turns" (Icetill
Explorer allows one more). Here the exceptions are looked for in what each card says or does, and the answer has to name every one of them. A new card with
an exception of its own makes this fail until the answer names it.
"""
from __future__ import annotations

import json
import re
import sys
from collections.abc import Callable, Iterable
from functools import cache
from pathlib import Path

import pytest

from src.server.routes.wiki import entries_text

sys.path.insert(0, str(Path(__file__).parents[1] / "cards/cats"))
_LINK = re.compile(r"\[\[[^|\]]+\|([^\]]+)\]\]")
Names = Callable[[], Iterable[str]]


@cache
def wiki(game: str) -> tuple[dict[str, str], dict[str, str]]:
    """The answers by their question, and the words of each card by its name, both without their links."""
    e = json.loads(entries_text(game))
    bare = lambda text: _LINK.sub(r"\1", text)
    return ({a["q"]: bare(a["a"]) for a in e["asks"]},
            {c["name"]: bare(" ".join(line["text"] for t in c["tiers"] for line in t["text"])) for c in e["cards"]})


def says(game: str, pattern: str, *but: str) -> Names:
    """The cards of a game with these words on them. `but`: those that have the words and are no exception."""
    return lambda: [name for name, text in wiki(game)[1].items() if re.search(pattern, text) and name not in but]


def _come_home() -> set[str]:
    """Whoever does not lie in the winner's house after a lost round, played with each cat and each head."""
    from test_cat_house import Table

    from src.cards.cats.house import CATS, HEADS
    out = set()
    for place in ("couch", "sunbeam", "bowl"):
        for key, c in CATS.items():
            t = Table("scrappy:0 sneaky:1", f"{key} sneaky:1").trick("scrappy:0", place, key)
            if c.breed != "fluffy" and not any(key in t.at(0, p) for p in ("couch", "sunbeam", "bowl")):
                out.add(c.name)
        for key, h in HEADS.items():
            t = Table("sneaky:9 sneaky:1", "sneaky:2 sneaky:1", heads=("nobody", key)).trick("sneaky:9", place, "sneaky:2")
            if "sneaky:2" in t.at(1, place):
                out.add(h.name)
    return out


def _change_the_bowl() -> set[str]:
    from src.cards.cats.house import CATS, HEADS
    return {c.name for c in CATS.values() if c.power.adds.room} | {h.name for h in HEADS.values() if h.room}


#: By the game and the question: whom its answer has to name.
NAMED: dict[str, dict[str, Names]] = {
    "cats": {
        "Where did my cat go?": _come_home,
        "How many cats can eat at a bowl?": _change_the_bowl,
        "Do cats on the couch give points?": says("cats", r"on their couch.*point|every cat on it is worth"),
        "Why did the cats change houses?": says("cats", r"trade every cat|take one cat from their house|send both cats"),
    },
    "yugioh": {
        "What is defence for?": says("yugioh", r"Pierces defence"),
        "How do I block?": says("yugioh", r"Pierces defence"),
        "When does a Flip happen?": says("yugioh", r"[Tt]urn (every|all their) monsters? face-up"),
    },
    "mtg": {"How many lands can I play?": says("mtg", r"play an additional land")},
    "minecraft": {
        "Can a new mob strike at once?": says("minecraft", r"may act at once"),
        "Why did my mob die when it attacked?": says("minecraft", r"takes no hit back"),
    },
    "clankers": {
        "How many parts can a robot carry?": says("clankers", r"more mounts|takes no mount"),
        "Can I attack more than once a turn?": says("clankers", r"you may attack again"),
    },
    "hearthstone": {"Can a minion attack twice?": says("hearthstone", r"may attack again|Windfury")},
    "pokemon": {"Can I attack more than once a turn?": says("pokemon", r"use an attack it has twice")},
    "kindling": {"Does it matter how my creature falls?": says("kindling", r"no candle goes out")},
    "finance": {
        "Why did I lose Capital when my Trader died?": says("finance", r"Whenever one of their Traders dies, they lose|when that one dies, they lose"),
        "Why did all my Traders die?": says("finance", r"(to|,) every Trader"),
        "Can I attack more than once a turn?": says("finance", r"attack once more"),
    },
}

#: By the game and the question: the words no card of the game has, for the answer knows of no exception.
NOBODY = {
    ("draft", "How many lands can I play?"): r"play an additional land",
    ("draft", "May two of mine block one attacker?"): r"can block (an additional|any number)",
    ("mtg", "May two of mine block one attacker?"): r"can block (an additional|any number)",
    ("kindling", "Can I attack more than once a turn?"): r"attack (again|twice)",
    ("minecraft", "Can I get rid of oil?"): r"(lose|remove|loses|takes? off) (all|\d+)? ?(of (your|the) )?oil",
}


@pytest.mark.parametrize("game, ask", [(g, q) for g, asks in NAMED.items() for q in asks])
def test_who_is_the_exception_is_named(game, ask):
    exceptions = sorted(NAMED[game][ask]())
    assert exceptions, "nobody is: then the answer needs no exception, and this no line"
    said = wiki(game)[0][ask]
    called = lambda name: name in said or name.split(" the ")[0].split(" ")[-1] in said.split()  # Karen
    assert [name for name in exceptions if not called(name)] == [], said


@pytest.mark.parametrize("game, ask", NOBODY)
def test_no_card_is_an_exception(game, ask):
    assert ask in wiki(game)[0]
    assert says(game, NOBODY[game, ask])() == []


#: What a wiki says every deck of its game has: the words of the answer, one of the cards that do it, and who has none.
IN_EVERY_DECK = {
    ("yugioh", "Every deck has a Mirror Force", r"^Mirror Force$"): set(),
    ("yugioh", "Every deck has a Ring of Destruction", r"^Ring of Destruction$"): set(),
    ("yugioh", "Every deck but Burn has a Heavy Storm", r"^Heavy Storm$"): {"Burn"},
    ("hearthstone", "Every deck has a card that hurts all minions", r"damage to (all|everyone)|Destroy all"): set(),
}


@pytest.mark.parametrize("game, words, card", IN_EVERY_DECK)
def test_what_every_deck_has(game, words, card):
    e = json.loads(entries_text(game))
    assert any(words in _LINK.sub(r"\1", a["a"]) for a in e["asks"]), "nobody says so any more"
    do = {c["id"] for c in e["cards"] if re.search(card, c["name"]) or re.search(card, wiki(game)[1][c["name"]])}
    without = {d["name"] for d in e["decks"] if not do & {x["id"] for x in d["cards"]}}
    assert without == IN_EVERY_DECK[game, words, card]
