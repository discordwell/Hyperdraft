"""Smoke test for Cats: two legacy bots play a whole game on the core, and the shared Game's adapter is registered.

Scoring, the end and the trick rules are the core's (tests/test_cats_core.py).
"""

from __future__ import annotations

import random

import src.engine.cats_core as C
from src.ai.cats_adapter import CatsAIAdapter
from src.cards.cats.CATS.decks import CATS_DECKS


def _game(seed: int) -> C.CatsState:
    return C.new_game((CATS_DECKS["Couch Empire"], CATS_DECKS["Naptime Tyrants"]), seed)


def test_cats_smoke_full_game():
    """Two medium bots play the whole game: nine rounds, every trick claimed or forfeited, then a result."""
    state = _game(42)
    bots = (CatsAIAdapter("medium", seat=0), CatsAIAdapter("medium", seat=1))
    tricks, claims, forfeits = 0, 0, 0
    while (turn := C.to_move(state)) is not None:
        step = C.apply(state, bots[turn[0]].choose(state))
        assert step.ok, step.reason
        tricks += sum(isinstance(e, C.TrickResolved) for e in step.events)
        claims += sum(isinstance(e, C.Claimed) for e in step.events)
        forfeits += sum(isinstance(e, C.TrickResolved) and e.winner is None for e in step.events)
        state = step.state
    assert (state.phase, state.round) == (C.OVER, C.ROUNDS + 1)
    assert tricks == C.ROUNDS and claims + forfeits == C.ROUNDS
    assert C.outcome(state) is not None


def test_cats_ai_easy_returns_a_legal_play():
    random.seed(0)
    state = _game(1)
    action = CatsAIAdapter("easy", seat=1).choose(state)
    assert action in C.legal_actions(state) and action.kind == C.PLAY


def test_cats_ai_pile_choice_is_an_offered_pile():
    """At its own claim decision, each tier names a pile the core offers."""
    for tier in ("easy", "medium", "hard"):
        random.seed(0)
        state = _game(6)
        bots = (CatsAIAdapter(tier, seat=0), CatsAIAdapter(tier, seat=1))
        while state.phase != C.CLAIM:
            state = C.apply(state, bots[C.to_move(state)[0]].choose(state)).state
        action = bots[state.trick.winner].choose(state)
        assert action.kind == C.CLAIM_PILE and action.pile in C.claim_piles(state)[0], tier


def test_cats_mode_adapter_registered():
    """mode_adapter.get_mode_adapter('cats') returns the CatsModeAdapter."""
    from src.engine.mode_adapter import get_mode_adapter
    adapter = get_mode_adapter("cats")
    assert adapter.mode == "cats"
