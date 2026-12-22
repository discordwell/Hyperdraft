"""Cats first set (CATS): the 56 cards are well formed, and decks drawn from the whole pool play on the core.

Two decks of 30 cards are sampled with replacement from the playable pool
(Cats, Moods, Snacks, Trinkets), each with its own Commander, and Regular on both
seats plays them through the port to the end of round 9.
"""

from __future__ import annotations

import random

import src.engine.cats_core as C
from src.ai.cats.bot import Bot
from src.ai.cats.port import PORT, SEATS, CatsGame, core_action
from src.ai.core.seeds import bot_rng
from src.cards.cats.CATS import (
    ALL_CARDS,
    COMMANDERS,
    CATS_LIST,
    MOODS,
    SNACKS,
    TRINKETS,
)
from src.engine.cats_core import CounterRule, spec_of


def _build_deck(seed: int) -> list:
    """A 30-card deck from the playable pool: 18 Cats, 6 Moods, 4 Snacks, 2 Trinkets."""
    rng = random.Random(seed)
    deck = rng.choices(CATS_LIST, k=18) + rng.choices(MOODS, k=6) + rng.choices(SNACKS, k=4)
    deck += rng.choices(TRINKETS, k=2)
    rng.shuffle(deck)
    return deck


def test_cats_first_set_full_game():
    """Regular on both seats plays two sampled decks with two different Commanders through round 9."""
    for seed in range(20):
        commanders = random.Random(seed).sample(COMMANDERS, 2)
        state = C.new_game(((commanders[0], _build_deck(seed)), (commanders[1], _build_deck(seed + 1))), seed)
        bots = {seat: Bot(seat, "regular", bot_rng(0)) for seat in SEATS}
        kinds: set[type] = set()
        while (d := PORT.decision(CatsGame(state))) is not None:
            action = bots[d.seat].decide(CatsGame(state), d, PORT)
            assert action in [a for a in PORT.legal(CatsGame(state), d) if a.disabled_reason is None], (seed, d)
            step = C.apply(state, core_action(state, action))
            assert step.ok, step.reason
            kinds.update(type(e) for e in step.events)
            state = step.state
        assert (state.phase, state.round) == (C.OVER, C.ROUNDS + 1), seed
        assert {C.CardPlayed, C.TrickResolved, C.RoundEnded, C.GameEnded} <= kinds, seed


def test_cats_first_set_card_structure():
    """Sanity: every card in the set has valid structure (name, value, etc.)."""
    from src.engine.types import CardType
    assert len(ALL_CARDS) == 56

    # Names unique
    names = [c.name for c in ALL_CARDS]
    assert len(set(names)) == 56, "card names must be unique"

    # Each Cat has a valid category and value 1..10
    for cat in CATS_LIST:
        cat_label = getattr(cat, "cats_category", None)
        assert cat_label in ("Sleek", "Fluffy", "Scrappy", "Sneaky"), (
            f"{cat.name}: bad category {cat_label}"
        )
        val = getattr(cat, "cats_value", None)
        assert isinstance(val, int) and 1 <= val <= 10, (
            f"{cat.name}: bad value {val}"
        )

    # Each Mood is Value 0 and decides a trick as Counter by its own test
    for mood in MOODS:
        assert getattr(mood, "cats_value", None) == 0
        assert any(type(e) is CounterRule for e in spec_of(mood).effects), (
            f"{mood.name}: no CounterRule effect"
        )

    # Each Snack has CATS_SNACK type
    for snack in SNACKS:
        assert CardType.CATS_SNACK in snack.characteristics.types

    # Each Trinket has CATS_TRINKET type and an attaches_to
    for trinket in TRINKETS:
        assert CardType.CATS_TRINKET in trinket.characteristics.types
        assert getattr(trinket, "cats_attaches_to", None) is not None, (
            f"{trinket.name}: missing cats_attaches_to"
        )

    # Each Commander has CATS_COMMANDER type and an effect
    for cmd in COMMANDERS:
        assert CardType.CATS_COMMANDER in cmd.characteristics.types
        assert spec_of(cmd).effects, f"{cmd.name}: no effect"
