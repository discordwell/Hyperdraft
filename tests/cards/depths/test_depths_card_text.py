"""A Depths card's text names its keywords and mechanics by one vocabulary, and prints no design note (DEP-6, DEP-6b).

Computed from every card of ``DEPTHS_CARDS``, SUBS and ABYS (DEP-6 checked
SUBS; DEP-6b renders the ABYS text from data and extends the checks to it).
Regressions, failing at the wave-4 base (360f486bf): six Vessels printed a
design note as their rule ("Cheap pack body.", "Vanilla aggressor.", ...),
Anti-Sub Drone printed its Reach as "reach", and cards printed keywords as
code ("silent_running") or in lower case ("homing"). Failing at the wave-5
base (876b24019): 77 ABYS cards did not name a keyword they have, or named it
as code.
"""

from __future__ import annotations

import re

import pytest

from depths_card_rig import new_game, put
from src.cards.depths import DEPTHS_CARDS
from src.cards.depths.keywords import CRUSH_DIVE, KEYWORDS, MECHANICS
from src.engine.depths import DepthBand
from src.engine.types import CardType

CARDS = sorted(DEPTHS_CARDS)
DESIGN_NOTES = ("Vanilla", "Cheap pack body.", "generic body", "token-style body", "aggressor.")
NAMES = list(KEYWORDS.values()) + list(MECHANICS)


def _keywords(card) -> set[str]:
    found = set(getattr(card, "depths_keywords", None) or ())
    found |= {a["keyword"] for a in card.characteristics.abilities or () if isinstance(a, dict) and a.get("keyword")}
    return found


def _spelled_like(name: str) -> re.Pattern:
    """``name`` in any case, with a space, hyphen or underscore between its words."""
    words = re.split(r"[ _-]", name)
    return re.compile(r"\b" + r"[ _-]?".join(map(re.escape, words)) + r"\b", re.IGNORECASE)


@pytest.mark.parametrize("name", CARDS)
def test_a_card_names_each_keyword_it_has(name):
    card = DEPTHS_CARDS[name]
    missing = [KEYWORDS[k] for k in sorted(_keywords(card)) if KEYWORDS[k] not in (card.text or "")]
    assert missing == []


@pytest.mark.parametrize("name", CARDS)
def test_a_card_prints_each_keyword_and_mechanic_as_the_vocabulary_spells_it(name):
    text = DEPTHS_CARDS[name].text or ""
    misspelled = [
        found.group(0)
        for vocabulary_name in NAMES
        for found in _spelled_like(vocabulary_name).finditer(text)
        if found.group(0) != vocabulary_name
    ]
    assert misspelled == []
    assert re.findall(r"\b[a-z]+_[a-z_]+\b", text) == []  # no code names


def test_no_card_prints_a_design_note():
    noted = [name for name in CARDS if any(note in (DEPTHS_CARDS[name].text or "") for note in DESIGN_NOTES)]
    assert noted == []


def test_every_keyword_a_card_has_is_in_the_vocabulary():
    assert set().union(*(_keywords(DEPTHS_CARDS[name]) for name in CARDS)) <= set(KEYWORDS)


def test_every_crush_dive_vessel_says_crush_dive():
    game, me, _opp = new_game()
    tagged = []
    for name in CARDS:
        card = DEPTHS_CARDS[name]
        if CardType.DEPTHS_VESSEL not in card.characteristics.types or not card.setup_interceptors:
            continue
        obj = put(game, me, name, band=DepthBand.MID)
        if any(i.source == obj.id and getattr(i, "depths_mechanic", None) == CRUSH_DIVE
               for i in game.state.interceptors.values()):
            tagged.append(name)

    assert len(tagged) == 9
    assert [name for name in tagged if CRUSH_DIVE not in DEPTHS_CARDS[name].text] == []
