"""The Cats port's redeal deals the hidden cards again from what the seat may see, so no world holds the true future (PLAN §1.3)."""
from __future__ import annotations

import itertools
import math
import random
from dataclasses import replace

import pytest

from src.ai.cats.port import PORT, SEATS, CatsGame, canonical
from src.ai.core.fork import fork, fork_for_seat, state_digest
from src.ai.core.seeds import bot_rng, seed_for
from src.engine import cats_core as C
from tests.ai.cats.seeded import game

REDEALS = 50


def mid_game(i: int, decisions: int = 8) -> CatsGame:
    g, rng = game(i), random.Random(i)
    for _ in range(decisions):
        d = PORT.decision(g)
        assert PORT.apply(g, rng.choice([a for a in PORT.legal(g, d) if a.disabled_reason is None])).ok
    return g


def next_steps(state: C.CatsState) -> list[float]:
    """The core's next three random steps (rule 9), without taking them."""
    return [random.Random((state.seed << 32) | (state.rng + k)).random() for k in range(3)]


def chance_top5(n: int) -> float:
    """The chance that a uniform shuffle of `n` distinct cards puts the same 5 on top in the same order."""
    return 1.0 if n <= 5 else 1 / math.perm(n, 5)


@pytest.mark.parametrize("me", [0, 1])
def test_redeals_match_the_true_libraries_and_random_steps_no_more_often_than_chance(me):
    g = mid_game(17)
    seat, state = SEATS[me], g.state
    true_top = [s.library[:5] for s in state.seats]
    true_steps = next_steps(state)
    pools = [len(state.seats[me].library),
             len(state.seats[1 - me].library) + len(state.seats[1 - me].hand) - len(state.seats[me].known)]
    expected = [REDEALS * chance_top5(n) for n in pools]
    assert min(pools) >= 15 and max(expected) < 1e-3  # under one match in a thousand runs of 50 redeals
    same_top, same_steps = [0, 0], 0
    for i in range(REDEALS):
        world = fork_for_seat(g, seat, PORT, bot_rng(seed_for(23, "cats-redeal", i)))
        same_top[0] += world.state.seats[me].library[:5] == true_top[me]
        same_top[1] += world.state.seats[1 - me].library[:5] == true_top[1 - me]
        same_steps += next_steps(world.state) == true_steps
    print(f"\nseat {seat}: pools {pools}, expected top-5 matches in {REDEALS} redeals {expected}; "
          f"seen {same_top}, next 3 random steps seen {same_steps}")
    assert max(same_top) <= 1 and same_steps == 0
    # A plain fork carries both: the case the redeal is for.
    plain = fork(g)
    assert [s.library[:5] for s in plain.state.seats] == true_top and next_steps(plain.state) == true_steps


def other_true_state(state: C.CatsState, me: int) -> C.CatsState:
    """A state the seat cannot tell from `state`: an unknown hand card of the other seat swapped with a library card
    of another name, and both libraries reordered."""
    mine, other = state.seats[me], state.seats[1 - me]
    names = state.spec
    i, j = next((i, j) for i, h in enumerate(other.hand) if h not in mine.known
                for j, c in enumerate(other.library) if names(h).name != names(c).name)
    hand, library = list(other.hand), list(other.library)
    hand[i], library[j] = library[j], hand[i]
    random.Random(1).shuffle(library)
    own = list(mine.library)
    random.Random(2).shuffle(own)
    seats = [None, None]
    seats[me] = replace(mine, library=tuple(own))
    seats[1 - me] = replace(other, hand=tuple(hand), library=tuple(library))
    return replace(state, seats=tuple(seats), seed=state.seed + 1, rng=state.rng + 3)


def _with_an_unseen_hand_card(me: int) -> CatsGame:
    """The first mid-game from game 19 on where the other seat holds a card this seat has not seen (Gary's look
    can show it the whole hand)."""
    for i in itertools.count(19):
        g = mid_game(i)
        if set(g.state.seats[1 - me].hand) - set(g.state.seats[me].known):
            return g


@pytest.mark.parametrize("me", [0, 1])
def test_two_true_states_with_one_view_deal_the_same_world(me):
    a = _with_an_unseen_hand_card(me)
    b = CatsGame(other_true_state(a.state, me))
    seat = SEATS[me]
    assert PORT.view(a, seat) == PORT.view(b, seat)
    assert state_digest(a, PORT.facts(a)) != state_digest(b, PORT.facts(b))
    assert canonical(a.state, me) == canonical(b.state, me)
    for s in range(5):
        dealt_a, dealt_b = fork_for_seat(a, seat, PORT, bot_rng(s)), fork_for_seat(b, seat, PORT, bot_rng(s))
        assert state_digest(dealt_a, PORT.facts(dealt_a)) == state_digest(dealt_b, PORT.facts(dealt_b))


def test_two_orders_of_same_named_hidden_cards_deal_identical_worlds():
    a = mid_game(1)  # Couch Empire in seat 0: two Empress Pomfs, two Mister Whiskers, two Duchess Velvets
    me = 0
    library = list(a.state.seats[me].library)
    names = [a.state.spec(c).name for c in library]
    i, j = next((i, j) for i in range(len(library)) for j in range(i + 1, len(library)) if names[i] == names[j])
    library[i], library[j] = library[j], library[i]
    seats = list(a.state.seats)
    seats[me] = replace(seats[me], library=tuple(library))
    b = CatsGame(replace(a.state, seats=tuple(seats)))
    for s in range(5):
        assert (fork_for_seat(a, "p1", PORT, bot_rng(s)).state.seats
                == fork_for_seat(b, "p1", PORT, bot_rng(s)).state.seats)


def visible(state: C.CatsState, me: int):
    """Everything the seat sees, where it is: its hand, the known cards, piles, attached, discards and the trick."""
    mine, other = state.seats[me], state.seats[1 - me]
    known = [(i, c) for i, c in enumerate(other.hand) if c in mine.known]
    return (mine.hand, known, [(s.piles, s.attached, s.discard, s.marks, s.bonus, s.known) for s in state.seats],
            state.trick, state.round, state.phase)


def test_a_redeal_moves_no_card_the_seat_can_see_and_keeps_every_zone_size():
    checked = 0
    for i in range(30):
        g, rng = game(i), random.Random(i)
        while (d := PORT.decision(g)) is not None:
            for me, seat in enumerate(SEATS):
                world = CatsGame(g.state)
                PORT.redeal(world, seat, random.Random(checked))
                assert visible(world.state, me) == visible(g.state, me)
                sizes = [(len(s.hand), len(s.library)) for s in g.state.seats]
                assert [(len(s.hand), len(s.library)) for s in world.state.seats] == sizes
                ids = sorted(c for s in g.state.seats for c in (*s.hand, *s.library))
                assert sorted(c for s in world.state.seats for c in (*s.hand, *s.library)) == ids
                assert all(c[1] == str(n) for n, s in enumerate(world.state.seats) for c in (*s.hand, *s.library))
                checked += 1
            assert PORT.apply(g, rng.choice([a for a in PORT.legal(g, d) if a.disabled_reason is None])).ok
    assert checked > 1000
