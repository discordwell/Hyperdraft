"""Smoke test for Cats: two Regular bots play a whole game on the core, and the shared Game's adapter is registered.

Scoring, the end and the trick rules are the core's (tests/test_cats_core.py).
"""

from __future__ import annotations

import src.engine.cats_core as C
from src.ai.cats.bot import Bot
from src.ai.cats.port import PORT, SEATS, CatsGame, core_action
from src.ai.core.seeds import bot_rng
from src.cards.cats.CATS.decks import CATS_DECKS


def _game(seed: int) -> C.CatsState:
    return C.new_game((CATS_DECKS["Couch Empire"], CATS_DECKS["Naptime Tyrants"]), seed)


def test_cats_smoke_full_game():
    """Two Regular bots play the whole game: nine rounds, every trick claimed or forfeited, then a result."""
    state = _game(42)
    bots = {seat: Bot(seat, "regular", bot_rng(0)) for seat in SEATS}
    tricks, claims, forfeits = 0, 0, 0
    while (d := PORT.decision(CatsGame(state))) is not None:
        step = C.apply(state, core_action(state, bots[d.seat].decide(CatsGame(state), d, PORT)))
        assert step.ok, step.reason
        tricks += sum(isinstance(e, C.TrickResolved) for e in step.events)
        claims += sum(isinstance(e, C.Claimed) for e in step.events)
        forfeits += sum(isinstance(e, C.TrickResolved) and e.winner is None for e in step.events)
        state = step.state
    assert (state.phase, state.round) == (C.OVER, C.ROUNDS + 1)
    assert tricks == C.ROUNDS and claims + forfeits == C.ROUNDS
    assert C.outcome(state) is not None


def test_cats_mode_adapter_registered():
    """mode_adapter.get_mode_adapter('cats') returns the CatsModeAdapter."""
    from src.engine.mode_adapter import get_mode_adapter
    adapter = get_mode_adapter("cats")
    assert adapter.mode == "cats"
