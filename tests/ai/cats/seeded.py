"""Seeded Cats games through the port, for the Cats bot tests (not a test file)."""
from __future__ import annotations

import random
import re
from typing import Iterator

from src.ai.cats.port import PORT, CatsGame, new_game
from src.ai.core.port import Action, Decision
from src.cards.cats.CATS.decks import CATS_DECKS

DECKS = list(CATS_DECKS)
PAIRINGS = [(a, b) for a in DECKS for b in DECKS]  # the 36 ordered pairings, seat-0 deck first
CARD_ID = re.compile(r"s[01]c\d\d")


def game(i: int) -> CatsGame:
    """Game `i`: pairing `i mod 36`, dealt from seed `i`."""
    a, b = PAIRINGS[i % len(PAIRINGS)]
    return new_game((CATS_DECKS[a], CATS_DECKS[b]), seed=i)


def walk(g: CatsGame, rng: random.Random) -> Iterator[tuple[Decision, list[Action], Action]]:
    """Play `g` to its end with random enabled actions; yield each decision, its actions and the one taken, before it is applied."""
    while (d := PORT.decision(g)) is not None:
        actions = PORT.legal(g, d)
        chosen = rng.choice([a for a in actions if a.disabled_reason is None])
        yield d, actions, chosen
        result = PORT.apply(g, chosen)
        assert result.ok, result.reason
