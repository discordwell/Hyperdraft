"""On a card across the water "you" is the one who reads it there. Their Black Sea Doctrine told whoever pointed at it "At the end of
your turn, 1 damage to the enemy Flagship for each of your dark boats", and it was his Flagship and their boats (2026-12-23)."""
from __future__ import annotations

import re

from src.ai.depths.port import DepthsGame
from src.cards.depths.fleets import CARDS, FLEETS, KEYWORDS
from src.engine import depths_core as C
from src.engine.depths_core import DEEP, MID, PERISCOPE, SURFACE, Held
from src.table.games.depths import board
from src.table.sides import across
from tests.table.two_readings import faults

#: The other side is "the enemy" on these cards, which the check of all games knows as "they".
ENEMY = (("an enemy boat", "a boat of theirs"), ("every enemy boat", "every boat of theirs"), ("the enemy loses", "they lose"),
         ("costs the enemy", "costs them"), ("the enemy ", "their "), ("enemy aircraft", "their aircraft"))
#: Where "they" and "them" are the boats, on both sides of the water.
BOATS = {"Twin Screws": "when they dive, they", "Flagship Umbra": "while they are dark", "Cold Layer": "looking at them"}


def theirs(name: str) -> str:
    return CARDS[name].across or across(CARDS[name].text)


def test_every_card_has_its_words_for_both_sides():
    wrong = []
    for name, card in CARDS.items():
        printed, turned = card.text.lower(), theirs(name).lower()
        for enemy, they in ENEMY:
            printed = printed.replace(enemy, they)
        if name in BOATS:
            assert BOATS[name] in printed and BOATS[name] in turned
            printed, turned = printed.replace(BOATS[name], "boats"), turned.replace(BOATS[name], "boats")
        wrong += faults(printed, turned)
    assert wrong == []


def test_a_keyword_says_the_same_on_a_boat_of_either_side():
    assert [name for name, says in KEYWORDS.values() if re.search(r"\b(you|yours?|they|them|theirs?|enemy)\b", says, re.I)] == []


def said(sea: C.Sea, seat: str) -> dict[str, str]:
    """What stands on each card in sight as ``seat`` reads it."""
    return {c["name"]: c.get("across", c["text"]) for c in board(DepthsGame(sea), seat)["cards"].values() if "text" in c}


def test_you_is_whoever_reads_a_card_and_only_what_is_theirs_is_turned():
    sea = C.new_sea((FLEETS["silent"], FLEETS["deep"]), 1)
    for side, name, depth in ((0, "Phantom", DEEP), (1, "Triton", SURFACE), (1, "Night Hunter", MID), (1, "Diesel Whisper", PERISCOPE)):
        sea.put(side, CARDS[name], depth, name)
    sea.find(sea.boats["Night Hunter"])
    sea.sides[0].hand = [Held("h", CARDS["Whisper Below"])]
    sea.sides[1].hand = [Held("i", CARDS["Dive Order"])]
    sea.sides[0].standing, sea.sides[1].standing = [Held("a", CARDS["Air Cover"])], [Held("b", CARDS["Black Sea Doctrine"])]
    sea.sides[0].wreck, sea.sides[1].wreck = [Held("c", CARDS["Resupply Run"])], [Held("d", CARDS["Implosion"])]
    mine, other = said(sea, "p1"), said(sea, "p2")
    assert all(mine[n] == CARDS[n].text for n in ("Phantom", "Whisper Below", "Air Cover", "Resupply Run", "Flagship Umbra"))
    assert all(mine[n] == theirs(n) != CARDS[n].text for n in ("Triton", "Night Hunter", "Black Sea Doctrine", "Implosion", "Flagship Leviathan"))
    assert mine["Black Sea Doctrine"] == "At the end of their turn, 1 damage to your Flagship for each of their dark boats."
    assert other["Black Sea Doctrine"] == CARDS["Black Sea Doctrine"].text and other["Air Cover"] == theirs("Air Cover")
    assert "Diesel Whisper" not in mine and "Dive Order" not in mine and "Phantom" not in other  # what cannot be seen is not told either
