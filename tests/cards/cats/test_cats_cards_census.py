"""The census: every served Cats card has a behavior test keyed by its printed text, and every sentence is covered."""

from __future__ import annotations

from collections import Counter
from pathlib import Path

from cats_card_kit import CARDS, MODULE

from src.cards.cats.CATS.decks import CATS_DECKS
from src.engine.cats_core import spec_of
from src.wiki import render, schema
from src.wiki.testing import census


def served_payload() -> schema.WikiPayload:
    """Every card of the six served decks (Commanders included) and the decks, with an empty manual and glossary."""
    decks, served = [], {}
    for deck_name, (commander, cards) in CATS_DECKS.items():
        counts = Counter([commander.name] + [c.name for c in cards])
        decks.append(render.deck(deck_name, {schema.CardKey(module=MODULE[n], name=n): k for n, k in counts.items()}))
        served.update((n, CARDS[n]) for n in counts)
    cards = []
    for name, card in sorted(served.items()):
        spec = spec_of(card)
        cards.append(render.card(MODULE[name], name, rules_text=card.text, cost=None,
                                 type_line=" ".join(filter(None, (spec.category, spec.kind.capitalize()))),
                                 flavor=card.flavor))
    return schema.WikiPayload(game="cats", title="Cats", rules_version=render.rules_version({}, cards),
                              manual=[], glossary=[], cards=cards, decks=decks)


def test_every_served_cats_card_has_a_behavior_test_for_its_printed_text():
    payload = served_payload()
    assert len(payload.cards) == 56
    assert census(payload, Path(__file__).parent) == []
