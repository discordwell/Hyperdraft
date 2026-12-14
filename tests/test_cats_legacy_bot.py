"""The legacy Cats bot plays on the core (``CatsAIAdapter.choose``), as it played before.

It stays until CATS-10 seats the new bot; CATS-7's bar plays against it, so its
reading of the opponent's hidden hand (Hard) is pinned here by a pair of states
that differ only in that hand.
"""

from __future__ import annotations

import random

import pytest

import src.engine.cats_core as C
from src.ai.cats_adapter import CatsAIAdapter
from src.cards.cats.CATS import ALL_CARDS
from src.cards.cats.CATS.decks import CATS_DECKS

DECKS = list(CATS_DECKS)
GAMES = 50
CARDS = {card.name: card for card in ALL_CARDS}


def _play(tier: str, seed: int) -> C.CatsState:
    """One game with the tier on both seats; every choice is checked against ``legal_actions``."""
    random.seed(seed)
    decks = (CATS_DECKS[DECKS[seed % len(DECKS)]], CATS_DECKS[DECKS[(seed // len(DECKS)) % len(DECKS)]])
    state = C.new_game(decks, seed)
    bots = (CatsAIAdapter(tier, seat=0), CatsAIAdapter(tier, seat=1))
    while (turn := C.to_move(state)) is not None:
        action = bots[turn[0]].choose(state)
        assert action in C.legal_actions(state), (tier, seed, action)
        step = C.apply(state, action)
        assert step.ok, step.reason
        state = step.state
    return state


@pytest.mark.parametrize("tier", ["easy", "medium", "hard"])
def test_each_tier_plays_50_games_on_the_core_to_the_end_with_legal_choices(tier):
    for seed in range(GAMES):
        state = _play(tier, seed)
        assert state.phase == C.OVER and state.round == C.ROUNDS + 1, (tier, seed)
        assert C.outcome(state) is not None


def _decks(seat0: list[str], seat1: list[str]):
    return ((None, [CARDS[n] for n in seat0]), (None, [CARDS[n] for n in seat1]))


# Seat 0's deck is the same in both twins; only which two cards are in its hand differ.
_TWIN_DECKS = _decks(
    ["The Magnificent Bartholomew", "Maximum Carnage", "Toby the Tubster", "Tabitha"],
    ["The Brigadier", "Gary Junior"],
)
_HIGH = ["The Magnificent Bartholomew", "Maximum Carnage"]  # 10 and 10
_LOW = ["Toby the Tubster", "Tabitha"]                      # 1 and 2


def _twin(hand: list[str]) -> C.CatsState:
    """Round 1, seat 1 to Pounce with The Brigadier (Sleek 9) or Gary Junior (Scrappy 1)."""
    library = [n for n in _HIGH + _LOW if n not in hand]
    return C.position(_TWIN_DECKS, seats=({"hand": hand, "library": library},
                                          {"hand": ["The Brigadier", "Gary Junior"]}))


def test_hard_estimates_the_opponents_plays_as_its_real_hand():
    state = C.new_game((CATS_DECKS[DECKS[0]], CATS_DECKS[DECKS[1]]), 7)
    hard = CatsAIAdapter("hard", seat=1)
    assert hard._estimate_opponent_likely_plays(state, 0) == list(state.seats[0].hand)


def test_hard_reads_the_hidden_hand_two_states_that_differ_only_there_get_different_pounces():
    high, low = _twin(_HIGH), _twin(_LOW)
    assert high.seats[1] == low.seats[1] and high.seats[0].deck == low.seats[0].deck
    assert C.to_move(high) == C.to_move(low) == (1, C.POUNCE)

    def pounce(tier, state):
        return state.spec(CatsAIAdapter(tier, seat=1).choose(state).card).name

    # Against 10s, Hard sets Scrappy with its 1; against a 1 and a 2, it plays its 9.
    assert pounce("hard", high) == "Gary Junior"
    assert pounce("hard", low) == "The Brigadier"
    # Medium reads no hidden card: the same Pounce in both.
    assert pounce("medium", high) == pounce("medium", low) == "The Brigadier"


def _medium_claim(snack: list[str]) -> tuple[C.Action, tuple[str, ...]]:
    """Medium (seat 0) Counters Tabitha with The Brigadier, wins, and claims."""
    state = C.position(
        _decks(["The Brigadier", "Crumpet", *snack], ["Tabitha", "Toby the Tubster"]),
        seats=({"hand": ["The Brigadier", "Crumpet"], "snack": snack}, {"hand": ["Toby the Tubster"]}),
        pounce="Tabitha",
    )
    medium = CatsAIAdapter("medium", seat=0)
    step = C.apply(state, medium.choose(state))
    assert step.ok and step.state.phase == C.CLAIM and step.state.trick.winner == 0
    return medium.choose(step.state), C.claim_piles(step.state)[0]


def test_medium_claims_snack_when_all_three_piles_are_offered():
    action, offered = _medium_claim([])
    assert offered == (C.TERRITORY, C.NAP, C.SNACK)
    assert action == C.Action(C.CLAIM_PILE, 0, pile=C.SNACK)


def test_medium_claims_nap_when_snack_is_not_offered():
    action, offered = _medium_claim(["Toby the Tubster"] * 4)
    assert offered == (C.TERRITORY, C.NAP)
    assert action == C.Action(C.CLAIM_PILE, 0, pile=C.NAP)
