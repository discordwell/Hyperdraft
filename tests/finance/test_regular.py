"""Regular with a deck of many small steps: it plays its turn to the end, and it does come to an end."""
from __future__ import annotations

import random

from src.ai.finance.mind import LEVELS, Mind
from src.ai.finance.search import answer_block
from src.cards.finance.floor import deck
from src.engine import finance_core as C

from .table import at, table


def _turn(f: C.Floor, seed: int) -> tuple[C.Floor, int]:
    """Seat 0 plays its turn as Regular does, the other blocks as it should; how many moves that took."""
    f, mind, turn, moves = f.copy(), Mind(0, LEVELS["regular"], random.Random(seed)), f.turn, 0
    while f.winner is None and f.turn == turn:
        if C.to_move(f) == 0:
            assert C.apply(f, mind.move(f)) is None
            moves += 1
        else:
            answer_block(f)
    return f, moves


def test_regular_goes_on_with_its_turn_where_its_first_look_ended():
    """A turn out of its own matches. It laid Hyena and Hedgehog, as far as it had looked, and ended its turn there with the win on
    the table: the Zombie Company takes 6 Debt and dies in its attack, they pay that Debt, and 2 more for the Hyena."""
    f = table(["Zombie Company", "Estate Sale"], ["Pilot Fish", ("Crocodile", 2), "Whale"], ["Crash", "Hedgehog", "Estate Sale", "Hyena", "Crash"],
              5, capital=(6, 8), tape=[2, 0, 1, 2])
    at(f, "Crocodile").spent = True
    assert sum([_turn(f, seed)[0].winner == 0 for seed in range(12)]) >= 9


def test_a_turn_of_regular_comes_to_an_end():
    for seed, (a, b) in enumerate((("Quick Money", "Vulture Fund"), ("Bull Run", "Quick Money"), ("Vulture Fund", "Bull Run"))):
        f, minds, moves = C.new_floor(seed, (deck(a), deck(b))), [Mind(i, LEVELS["regular"], random.Random(seed + i)) for i in (0, 1)], {}
        while f.winner is None:
            assert C.apply(f, minds[C.to_move(f)].move(f)) is None
            moves[f.turn] = moves.get(f.turn, 0) + 1
            assert moves[f.turn] < 80
