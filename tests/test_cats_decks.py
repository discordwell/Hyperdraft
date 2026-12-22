"""CATS — the served decks: each is legal, and each plays a whole game on the core.

The decks are `src.cards.cats.CATS.decks.CATS_DECKS`.
"""

from __future__ import annotations

import pytest

import src.engine.cats_core as C
from src.ai.cats.bot import Bot
from src.ai.cats.port import PORT, SEATS, CatsGame
from src.ai.core.seeds import bot_rng
from src.cards.cats.CATS import COMMANDERS as ALL_COMMANDERS
from src.cards.cats.CATS.decks import CATS_DECKS
from src.engine.types import CardType


def test_all_decks_legal():
    """Each registered deck is a (commander, list[30 CardDefinition]) tuple.

    Six are registered: the 4 original archetypes plus Greg's Diary and
    Naptime Denial.
    """
    assert len(CATS_DECKS) >= 4, f"expected at least 4 decks, got {len(CATS_DECKS)}"
    baseline_names = {"Couch Empire", "Naptime Tyrants", "Snack Rush", "Shadow Cats"}
    assert baseline_names.issubset(set(CATS_DECKS.keys())), (
        f"baseline decks missing: {baseline_names - set(CATS_DECKS.keys())}"
    )

    commander_names = {c.name for c in ALL_COMMANDERS}

    for name, (commander, deck) in CATS_DECKS.items():
        # Commander must be one of the 6 pre-game commanders.
        assert commander is not None, f"{name}: commander is None"
        assert commander.name in commander_names, (
            f"{name}: commander {commander.name!r} not in known commanders"
        )
        assert CardType.CATS_COMMANDER in commander.characteristics.types, (
            f"{name}: commander missing CATS_COMMANDER type"
        )

        # Deck must be exactly 30 cards.
        assert isinstance(deck, list), f"{name}: deck not a list"
        assert len(deck) == 30, f"{name}: expected 30 cards, got {len(deck)}"

        # No banned cards (Commanders may not appear in deck list — they live in command zone).
        for cd in deck:
            assert CardType.CATS_COMMANDER not in cd.characteristics.types, (
                f"{name}: commander card {cd.name!r} found in deck list "
                f"(commanders must be passed via the commander slot only)"
            )


def _regular_game(decks, seed: int) -> C.CatsState:
    """One game with Regular on both seats through the port; every action is one `port.legal` enables."""
    game = CatsGame(C.new_game(decks, seed))
    bots = {seat: Bot(seat, "regular", bot_rng(0)) for seat in SEATS}
    while (d := PORT.decision(game)) is not None:
        action = bots[d.seat].decide(game, d, PORT)
        assert action in [a for a in PORT.legal(game, d) if a.disabled_reason is None], (seed, d, action)
        assert PORT.apply(game, action).ok
    return game.state


@pytest.mark.parametrize("deck_name", list(CATS_DECKS.keys()))
def test_deck_plays_complete_game(deck_name: str):
    """The named deck plays a whole 9-round game against itself on the core, Regular on both seats."""
    deck = CATS_DECKS[deck_name]
    state = _regular_game((deck, deck), 123 + sorted(CATS_DECKS).index(deck_name))
    assert (state.phase, state.round) == (C.OVER, C.ROUNDS + 1), deck_name
    assert C.outcome(state) is not None
