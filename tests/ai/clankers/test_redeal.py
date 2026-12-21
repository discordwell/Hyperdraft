"""The Clankers port's redeal deals the hidden cards again from what the seat may see, so no world holds the true
future (PLAN §1.3)."""
from __future__ import annotations

import json
import random
from collections import Counter

import pytest

from src.ai.clankers.port import PORT, ClankersGame, known_top
from src.ai.core.fork import fork, fork_for_seat, state_digest
from src.ai.core.seeds import bot_rng, seed_for
from src.engine import clankers_core as core
from tests.ai.clankers.seeded import enabled, game, walk
from tests.cards.clankers.core_setup import build, seat

REDEALS = 50


def mid_game(i: int, steps: int = 60) -> ClankersGame:
    g, rng = game(i), random.Random(i)
    for _ in range(steps):
        assert PORT.apply(g, rng.choice(enabled(g, PORT.decision(g)))).ok
    return g


def copy_of(g: ClankersGame) -> ClankersGame:
    return ClankersGame(core.clone(g.state), json.loads(json.dumps(g.known)), [dict(p) for p in g.plays], g.digest)


def next_draws(state: core.State) -> list[float]:
    """The core RNG's next three numbers, without taking them."""
    r = random.Random()
    r.setstate(state.rng.getstate())
    return [r.random() for _ in range(3)]


def names(state: core.State, ids) -> list[str]:
    return [state.objects[o].card for o in ids]


def chance_top5(pool: list[str], top: list[str]) -> float:
    """The chance that a uniform shuffle of the names `pool` puts the names `top` on five given places, in order."""
    left, p = Counter(pool), 1.0
    for k, name in enumerate(top):
        p *= left[name] / (len(pool) - k)
        left[name] -= 1
    return p


@pytest.mark.parametrize("me", ["p1", "p2"])
def test_redeals_match_the_true_libraries_and_random_draws_no_more_often_than_chance(me):
    g = mid_game(17)
    state = g.state
    other = "p2" if me == "p1" else "p1"
    assert known_top(g, "p1") == known_top(g, "p2") == []  # no seat knows its top
    tops = {s: names(state, state.seats[s].library[:5]) for s in (me, other)}
    pools = {me: names(state, state.seats[me].library),
             other: names(state, [o for o in state.seats[other].hand if o not in g.known.get(me, {}).get("hand", [])]
                          + state.seats[other].library)}
    chance = {s: chance_top5(pools[s], tops[s]) for s in pools}
    expected = {s: REDEALS * chance[s] for s in pools}
    assert min(len(p) for p in pools.values()) >= 30 and max(expected.values()) < 1e-3
    same, same_draws = Counter(), 0
    true_draws = next_draws(state)
    for i in range(REDEALS):
        world = fork_for_seat(g, me, PORT, bot_rng(seed_for(23, "clankers-redeal", i)))
        for s in (me, other):
            same[s] += names(world.state, world.state.seats[s].library[:5]) == tops[s]
        same_draws += next_draws(world.state) == true_draws
    print(f"\nseat {me}: pools {[len(p) for p in pools.values()]}; chance of the same top 5 per redeal "
          f"{chance}; expected matches in {REDEALS} {expected}; seen {dict(same)}; same next 3 draws {same_draws}")
    assert max(same.values()) <= 1 and same_draws == 0
    plain = fork(g)  # a plain fork carries both: the case the redeal is for
    assert {s: names(plain.state, plain.state.seats[s].library[:5]) for s in (me, other)} == tops
    assert next_draws(plain.state) == true_draws


def other_true_state(g: ClankersGame, me: str, *, move_ids: bool) -> ClankersGame:
    """A game `me` cannot tell from `g`: hidden objects moved between hidden slots (ids move) or two hidden cards'
    names swapped (ids stay); both with another RNG."""
    b = copy_of(g)
    s = b.state
    other = "p2" if me == "p1" else "p1"
    theirs, mine = s.seats[other], s.seats[me]
    knows = set(g.known.get(me, {}).get("hand", []))
    if move_ids:
        i = next(i for i, o in enumerate(theirs.hand) if o not in knows)
        j = next(j for j, o in enumerate(theirs.library) if s.objects[o].card != s.objects[theirs.hand[i]].card)
        theirs.hand[i], theirs.library[j] = theirs.library[j], theirs.hand[i]
        s.objects[theirs.hand[i]].zone, s.objects[theirs.library[j]].zone = core.HAND, core.LIBRARY
        random.Random(3).shuffle(theirs.library)
        pinned = len(known_top(g, me))
        rest = mine.library[pinned:]
        random.Random(4).shuffle(rest)
        mine.library[pinned:] = rest
    else:
        hidden = theirs.library + mine.library[len(known_top(g, me)):]
        a, c = next((a, c) for a in hidden for c in hidden
                    if s.objects[a].owner == s.objects[c].owner and s.objects[a].card != s.objects[c].card)
        s.objects[a].card, s.objects[c].card = s.objects[c].card, s.objects[a].card
    s.rng = random.Random(99)
    return b


@pytest.mark.parametrize("move_ids", [True, False], ids=["ids-move", "names-swap"])
@pytest.mark.parametrize("me", ["p1", "p2"])
def test_two_true_states_with_one_view_and_one_rng_deal_one_world(me, move_ids):
    a = mid_game(19)
    b = other_true_state(a, me, move_ids=move_ids)
    assert PORT.view(a, me) == PORT.view(b, me)
    assert state_digest(a, PORT.facts(a)) != state_digest(b, PORT.facts(b)) or core.digest(a.state) != \
        core.digest(b.state)
    for k in range(5):
        wa, wb = fork_for_seat(a, me, PORT, bot_rng(k)), fork_for_seat(b, me, PORT, bot_rng(k))
        assert state_digest(wa, PORT.facts(wa)) == state_digest(wb, PORT.facts(wb))
        assert next_draws(wa.state) == next_draws(wb.state)


def zones(state: core.State) -> list:
    return [(s, len(st.hand), len(st.library), sorted(st.hand + st.library)) for s, st in state.seats.items()]


def test_a_redeal_moves_no_card_the_seat_can_see_and_keeps_every_zone():
    """Over every decision of 16 games and both seats: the seat's view is the same after a redeal (its hand, the
    other hand's known cards in their places, both floors and heaps, its known top in order, its own waiting
    scry's cards), every zone keeps its size and its seat's objects, and a hidden object holds only its name."""
    checked, with_top, with_scry = 0, 0, 0
    for i in range(16):
        g = game(i)
        for _ in walk(g, random.Random(i)):
            for s in ("p1", "p2"):
                world = copy_of(g)
                PORT.redeal(world, s, random.Random(checked))
                assert PORT.view(world, s) == PORT.view(g, s)
                assert zones(world.state) == zones(g.state)
                for st in world.state.seats.values():
                    for o in st.hand + st.library:
                        obj = world.state.objects[o]
                        assert (obj.damage, obj.exhausted, obj.host, obj.parts, obj.counters) == (0, False, None,
                                                                                                    [], {})
                        assert obj.zone == (core.HAND if o in st.hand else core.LIBRARY)
                checked += 1
                with_top += bool(g.known.get(s, {}).get("top"))
                with_scry += g.state.choice is not None and g.state.choice["seat"] == s and bool(
                    g.state.choice["seen"])
    print(f"\nredeal checks: {checked}, with a known top {with_top}, with the seat's own scry waiting {with_scry}")
    assert checked > 1500 and with_top > 0 and with_scry > 0


def test_a_redeal_keeps_the_seats_own_waiting_scry_and_deals_the_other_seats_scry_new_cards():
    pos = build(seat("ETHOS-7", hand=["Diagnostic Sweep"], compute=5,
                     library=["Apex Hulk", "Patch", "Heuristic Loop", "Bulwark Frame", "Patch", "Logic Lance",
                              "Decoder Spike", "Heuristic Sentry"] * 3), seat("ETHOS-7"))
    g = ClankersGame(pos.state)
    d = PORT.decision(g)
    assert PORT.apply(g, next(a for a in enabled(g, d) if a.source == pos["Diagnostic Sweep"])).ok
    seen = list(g.state.choice["seen"])
    mine = fork_for_seat(g, "p1", PORT, bot_rng(1))
    assert mine.state.choice["seen"] == seen and mine.state.seats["p1"].library[:3] == seen
    assert names(mine.state, seen) == ["Apex Hulk", "Patch", "Heuristic Loop"]
    dealt = set()
    for k in range(8):
        w = fork_for_seat(g, "p2", PORT, bot_rng(k))
        assert w.state.choice["seen"] == w.state.seats["p1"].library[:3]
        dealt.add(tuple(names(w.state, w.state.choice["seen"])))
    assert len(dealt) > 1  # p2's worlds deal p1's scry other cards
