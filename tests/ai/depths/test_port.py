"""Depths' port (PLAN §1.3): what ``legal`` lists ``apply`` takes, the kinds map onto the core's, a view
hides no hidden card, the lists are the fleets', and the actions that draw for the acting seat are marked
``chance``."""
from __future__ import annotations

import itertools
import random
from collections import Counter

import pytest

from src.ai.core.fork import fork, state_digest
from src.ai.depths import port as P
from src.ai.depths.port import ENGINE_PORT, KINDS, PORT
from src.ai.depths.registry import deck_list
from src.engine import depths_actions as A
from src.engine.depths import DepthBand
from src.engine.types import ZoneType
from tests.test_depths_actions import PAIRINGS, legacy_positions, new_game

MAX_TURNS = 80


def _digest(game) -> str:
    return state_digest(game, A.state_facts(game))


def _check_every_action(game, port, seen: Counter) -> None:
    """Every enabled action ``port`` lists at the pending decision is taken by ``apply`` on a fork; every
    disabled one is refused with exactly its reason and changes nothing."""
    d = port.decision(game)
    listed = port.legal(game, d)
    assert any(a.disabled_reason is None for a in listed), (d, listed)
    probe, before = fork(game), _digest(game)
    for a in listed:
        if a.disabled_reason is not None:
            result = port.apply(probe, a)
            assert (result.ok, result.reason) == (False, a.disabled_reason), (d, a)
            seen["disabled"] += 1
        else:
            result = port.apply(fork(game), a)
            assert result.ok, (d, a, result.reason)
            seen["enabled"] += 1
    assert _digest(probe) == before, d
    seen[d.kind] += 1


def _random_game(seed: int, port, seen: Counter, every: int = 1) -> None:
    game, rng = new_game(seed, *PAIRINGS[seed % len(PAIRINGS)]), random.Random(seed)
    for k in itertools.count():
        d = port.decision(game)
        if d is None or game.state.turn_number > MAX_TURNS:
            break
        if k % every == 0:
            _check_every_action(game, port, seen)
        choice = rng.choice([a for a in port.legal(game, d) if a.disabled_reason is None])
        assert port.apply(game, choice).ok


def test_every_listed_action_of_random_engine_port_games_is_taken_or_refused_with_its_reason():
    """20 random-legal games through ``ENGINE_PORT``, every 4th decision (every decision cost 300 s on the
    loaded Mac: 37,436 forks; DEP-8's differential covers the same list over the legacy games)."""
    seen: Counter = Counter()
    for seed in range(20):
        _random_game(seed, ENGINE_PORT, seen, every=4)
    print("\nENGINE_PORT:", dict(seen))
    assert {"main", "attack", "respond", "block"} <= set(seen)


def test_every_listed_action_of_random_port_games_is_taken_or_refused_with_its_reason():
    """5 random-legal games through ``PORT``, whose attack lists the chooser's whole volleys."""
    seen: Counter = Counter()
    for seed in range(5):
        _random_game(seed, PORT, seen)
    print("\nPORT:", dict(seen))
    assert {"main", "attack", "respond", "block"} <= set(seen)


def test_each_engine_decision_kind_maps_onto_the_cores():
    assert KINDS == {A.MAIN: "main", A.ATTACK: "attack", A.DETECT: "respond", A.INTERCEPT: "block",
                     A.DISCARD: "choice", A.PAY: "choice"}
    game = new_game(3, "SUBS_wolfpack", "SUBS_carrier")
    d = A.decision(game)
    assert PORT.decision(game) == ENGINE_PORT.decision(game) and PORT.decision(game).kind == "main"
    assert PORT.decision(game).seat == d.seat


def test_each_engine_action_round_trips_through_the_port():
    """Every action of 8 random-legal games, every 3rd decision: the port's action decodes to the engine's
    action with the same id, and its fields are the engine's."""
    count = 0
    for seed in range(8):
        game, rng = new_game(seed, *PAIRINGS[seed % len(PAIRINGS)]), random.Random(seed)
        k = 0
        while (d := A.decision(game)) is not None and game.state.turn_number <= MAX_TURNS:
            listed = A.legal_actions(game, d.seat)
            if k % 3 == 0:
                for engine_action, action in zip(listed, ENGINE_PORT.legal(game, ENGINE_PORT.decision(game))):
                    (step,) = ENGINE_PORT._steps(game, d.seat, action)
                    assert step.id == engine_action.id == action.id
                    assert step == engine_action.__class__(**{**engine_action.__dict__, "disabled_reason": None,
                                                             "label": ""})
                    assert (action.kind, action.source, action.targets, action.placement, action.label,
                            action.disabled_reason) == (engine_action.kind, engine_action.card, engine_action.targets,
                                                        engine_action.band, engine_action.label,
                                                        engine_action.disabled_reason)
                    count += 1
            k += 1
            assert A.apply(game, rng.choice([a for a in listed if a.disabled_reason is None]))[0]
    assert count > 1000


def _swap_their_hidden_cards(game, seat: str) -> None:
    """Swap the other seat's hand with the top of its library, and rotate the seat's own library."""
    state = game.state
    other = next(pid for pid in state.players if pid != seat)
    hand, library = state.zones[f"hand_{other}"].objects, state.zones[f"library_{other}"].objects
    n = min(len(hand), len(library))
    hand[:n], library[:n] = library[:n], hand[:n]
    for oid in hand:
        state.objects[oid].zone = state.zones[f"hand_{other}"].type
    for oid in library:
        state.objects[oid].zone = state.zones[f"library_{other}"].type
    own = state.zones[f"library_{seat}"].objects
    own[:] = own[1:] + own[:1]


def test_two_states_that_differ_only_in_what_the_seat_cannot_see_give_one_view():
    game = new_game(6, "SUBS_carrier", "SUBS_deep_strike")
    rng = random.Random(6)
    while game.state.turn_number < 6:
        d = A.decision(game)
        assert A.apply(game, rng.choice([a for a in A.legal_actions(game, d.seat) if a.disabled_reason is None]))[0]
    seat = A.decision(game).seat
    other = fork(game)
    _swap_their_hidden_cards(other, seat)

    assert PORT.view(other, seat) == PORT.view(game, seat)
    assert PORT.view(other, next(p for p in game.state.players if p != seat)) != \
        PORT.view(game, next(p for p in game.state.players if p != seat))
    view = PORT.view(game, seat).data
    hidden = {*game.state.zones[f"library_{seat}"].objects,
              *(o for pid in game.state.players if pid != seat for o in game.state.zones[f"hand_{pid}"].objects)}
    assert not [oid for oid in hidden if oid in PORT.view(game, seat).facts]
    assert view["hand"] and set(view) >= {"board", "pools", "cap", "flagships", "hand_sizes", "library_sizes",
                                          "graveyards", "record", "offers"}


def test_the_known_lists_are_the_fleets():
    game = new_game(2, "SUBS_wolfpack", "SUBS_silent_hunter")
    seats = list(game.state.players)

    assert PORT.known_lists(game) == {seats[0]: sorted(deck_list("SUBS_wolfpack")),
                                      seats[1]: sorted(deck_list("SUBS_silent_hunter"))}


# ---------------------------------------------------------------------------
# chance: what draws for the seat that acts is marked
# ---------------------------------------------------------------------------

def chance_misses(positions, every_action=True) -> tuple[list, Counter]:
    """Each enabled action of ``PORT`` at the seat's own main and attack decisions, applied on a fork: the
    ones that drew into the seat's hand or moved the state RNG while not marked ``chance``. End of phase and
    of turn are left out: they hand the decision on, and the next draw is the next turn's."""
    misses, seen = [], Counter()
    for game, d in positions:
        if d.kind not in (A.MAIN, A.ATTACK):
            continue
        for a in PORT.legal(game, PORT.decision(game)):
            if a.disabled_reason is not None or a.kind in ("end_phase", "end_turn"):
                continue
            copy = fork(game)
            before, rng = len(copy.state.zones[f"library_{d.seat}"].objects), copy.state._rng.getstate()
            PORT.apply(copy, a)
            drew = len(copy.state.zones[f"library_{d.seat}"].objects) < before
            if (drew or copy.state._rng.getstate() != rng) and not a.chance:
                misses.append((a.id, a.label))
            seen["chance" if a.chance else "sure"] += 1
            seen["drew"] += drew
    return misses, seen


def test_no_action_that_draws_for_its_seat_is_left_unmarked():
    """Every 6th decision of the legacy games of seed 1 (one per pairing)."""
    misses, seen = chance_misses(itertools.islice(legacy_positions((1,)), 0, None, 6))
    print("\nchance census:", dict(seen))
    assert misses == []
    assert seen["sure"] > 500


def test_a_planted_drawing_card_is_caught(monkeypatch):
    """A Pressure Hull Veteran ("Crush-Dive: draw 1.") at Mid: its dive draws. With the table it is chance;
    with its entry taken out, the census names it."""
    from tests.test_depths_engine_takes_what_it_lists import _in

    game = new_game(4, "SUBS_deep_strike", "SUBS_wolfpack")
    seat = A.decision(game).seat
    game.state.players[seat].sc = 5
    veteran = _in(game, seat, "Pressure Hull Veteran", ZoneType.BATTLEFIELD)
    veteran.state.depth_band = DepthBand.MID
    positions = [(game, A.decision(game))]

    assert chance_misses(positions)[0] == []
    monkeypatch.setattr(P, "CHANCE_CARDS", {k: v for k, v in P.CHANCE_CARDS.items() if k != "Pressure Hull Veteran"})
    assert any(action_id.startswith(f"dive:{veteran.id}") for action_id, _ in chance_misses(positions)[0])


@pytest.mark.parametrize("seed", [1, 2])
def test_every_volley_port_lists_is_taken(seed):
    """At the attack decisions of seeded legacy games, each listed volley is taken by the engine on a fork."""
    count = 0
    for game, d in legacy_positions((seed,), PAIRINGS[:8]):
        if d.kind != A.ATTACK:
            continue
        for a in PORT.legal(game, PORT.decision(game)):
            if a.kind == "volley":
                result = PORT.apply(fork(game), a)
                assert result.ok, (a.id, result.reason)
                count += 1
    assert count >= 50
