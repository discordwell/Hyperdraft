"""The core's one trick decision, which the Cats port's bot shares with `apply`."""
from __future__ import annotations

import random
from collections import Counter

from src.cards.cats.CATS.decks import CATS_DECKS
from src.engine import cats_core as C

DECKS = (CATS_DECKS["Couch Empire"], CATS_DECKS["Naptime Tyrants"])
PAIRINGS = [(a, b) for a in CATS_DECKS for b in CATS_DECKS]


def printed(state):
    return C._printed(state, 0), C._printed(state, 1)


# ── Step 1: the core's trick decision ──────────────────────────────────────


def test_decide_trick_names_every_trick_as_apply_resolves_it():
    rules = Counter()
    for i in range(100):
        a, b = PAIRINGS[i % len(PAIRINGS)]
        state, rng = C.new_game((CATS_DECKS[a], CATS_DECKS[b]), seed=i), random.Random(i)
        while C.to_move(state) is not None:
            action = rng.choice(C.legal_actions(state))
            call = None
            if state.phase == C.COUNTER:
                lead = state.lead
                hands = [len(s.hand) for s in state.seats]
                hands[lead] -= 1  # the Counter's card leaves its hand as the trick resolves
                call = C.decide_trick(state.spec(state.trick.pounce), state.spec(action.card), lead=lead,
                                      piles=(C.pile_cards(state, 0), C.pile_cards(state, 1)), hands=tuple(hands),
                                      printed=printed(state))
            step = C.apply(state, action)
            if call is not None:
                e = next(e for e in step.events if isinstance(e, C.TrickResolved))
                assert call == (e.rule, e.set_by, e.values, e.tie, e.winner, e.forfeit), (i, state.round)
                rules[e.rule if not e.forfeit else "forfeit"] += 1
            state = step.state
    # Every rule the function holds is met: the four Categories, the Counter Moods' tests and the Trinket forfeit.
    assert {"Sleek", "Fluffy", "Scrappy", "Sneaky", "forfeit", C.LOWEST, C.HIGHEST, C.FEWER_HAND, C.MORE_PILES,
            C.FEWER_PILES} <= set(rules), rules


def test_decide_trick_reads_only_its_numbers():
    whiskers, pomf = (C.spec_of(next(c for c in DECKS[0][1] if c.name == n)) for n in ("Mister Whiskers", "Empress Pomf"))
    fluffy_tie = C.CardSpec("Fluffy 9", C.CAT, 9, "Fluffy")
    # Under Fluffy a tie goes to the seat with fewer pile cards; seat 0 leads and Counters here.
    assert C.decide_trick(pomf, fluffy_tie, lead=0, piles=(2, 4), hands=(3, 3), printed=(False, False))[4] == 0
    assert C.decide_trick(pomf, fluffy_tie, lead=0, piles=(4, 2), hands=(3, 3), printed=(False, False))[4] == 1
    assert C.decide_trick(whiskers, pomf, lead=1, piles=(0, 0), hands=(4, 4), printed=(False, False))[:5] == (
        "Sleek", "Sleek", (7, 9), None, 1)
