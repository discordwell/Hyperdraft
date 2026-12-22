"""Every Cats card prints the rules text the core renders from its effects, and keeps its flavor apart."""

from __future__ import annotations

import re

import pytest

from src.cards.cats.CATS import ALL_CARDS
from src.engine.cats_core import render_text, spec_of
from src.wiki.checks import split_sentences

MAX_WORDS = 12  # PLAN 3.2: a word is a visible token that holds a letter


def _words(text: str) -> int:
    return sum(1 for token in text.split() if re.search(r"[A-Za-z]", token))


def test_the_set_holds_56_cards_with_unique_names():
    assert len(ALL_CARDS) == 56 == len({c.name for c in ALL_CARDS})


@pytest.mark.parametrize("card", ALL_CARDS, ids=lambda c: c.name)
def test_card_text_is_its_rendered_rules_and_its_flavor_is_apart(card):
    spec = spec_of(card)
    assert card.text == render_text(spec)
    assert _words(card.text) <= MAX_WORDS, f"{card.name}: {_words(card.text)} words"
    assert all(s.endswith(".") for s in split_sentences(card.text))
    assert " ".join(split_sentences(card.text)) == card.text
    assert isinstance(card.flavor, str)
    assert not card.flavor or card.flavor not in card.text
    assert "pile_" not in card.text and "CATS_" not in card.text
    if spec.kind == "mood":
        assert card.text.startswith("As Counter:")
    assert spec.value == getattr(card, "cats_value", 0)
    assert spec.category == getattr(card, "cats_category", None)
    assert spec.sneaky == getattr(card, "cats_sneaky_value", None)
