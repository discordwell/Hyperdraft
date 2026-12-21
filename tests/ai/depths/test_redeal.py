"""Depths' redeal (PLAN §1.3): a world keeps nothing the seat cannot see.

- Over 50 redeals neither library's top five nor the state RNG's next three draws match the true game's
  more often than chance.
- Two true games the seat cannot tell apart (the other seat's hand and library swapped, the seat's own
  library rotated) deal one world, ``state_digest`` with the port's facts, from one rng.
- Cards hold their interceptors in every zone, and a redeal moves cards with no zone-change event: a card
  dealt from the library into the hand is played from it in the world, the ones dealt into the library
  run no handler there, and play goes on.
- A live server session's game, waiting on the person, is dealt a world that holds no session, future or
  event and plays to its end; the live game is unchanged and its pending future not done.
- The redeal's cost is printed (``-s``).
"""
from __future__ import annotations

import asyncio
import copy
import random
import statistics
import time

import pytest

from src.ai.core.fork import fork, fork_for_seat, state_digest
from src.ai.core.seeds import bot_rng, seed_for
from src.ai.depths.port import ENGINE_PORT, PORT
from src.engine import depths
from src.engine import depths_actions as A
from src.engine.types import ZoneType
from tests.test_depths_actions import new_game

REDEALS = 50


def digest(game) -> str:
    return state_digest(game, PORT.facts(game))


def _random_to(game, turn: int, rng: random.Random) -> None:
    while (d := A.decision(game)) is not None and not (game.state.turn_number >= turn and d.kind == A.MAIN):
        assert A.apply(game, rng.choice([a for a in A.legal_actions(game, d.seat) if a.disabled_reason is None]))[0]


@pytest.fixture(scope="module")
def table():
    game = new_game(17, "SUBS_carrier", "SUBS_silent_hunter")
    _random_to(game, 6, random.Random(17))
    return game


def top5(game, key: str) -> list:
    return game.state.zones[key].objects[:5]


def _rng_draws(game) -> list:
    rng = copy.deepcopy(game.state._rng)
    return [rng.random() for _ in range(3)]


@pytest.mark.parametrize("seat_index", [0, 1])
def test_no_world_keeps_a_librarys_top_five_or_the_rng(table, seat_index):
    seat = list(table.state.players)[seat_index]
    libraries = [f"library_{pid}" for pid in table.state.players]
    true_top = {lib: top5(table, lib) for lib in libraries}
    true_draws = _rng_draws(table)
    plain = fork(table)
    assert {lib: top5(plain, lib) for lib in libraries} == true_top and _rng_draws(plain) == true_draws

    same_top = {lib: 0 for lib in libraries}
    same_draws = 0
    for i in range(REDEALS):
        world = fork_for_seat(table, seat, PORT, bot_rng(seed_for(13, "depths-redeal", i)))
        for lib in libraries:
            same_top[lib] += top5(world, lib) == true_top[lib]
        same_draws += _rng_draws(world) == true_draws
    assert max(same_top.values()) <= 2 and same_draws == 0, (same_top, same_draws)


def test_two_games_the_seat_cannot_tell_apart_deal_one_world(table):
    seat, other = A.decision(table).seat, next(p for p in table.state.players if p != A.decision(table).seat)
    a, b = table, fork(table)
    objects = b.state.objects
    hand, library = b.state.zones[f"hand_{other}"].objects, b.state.zones[f"library_{other}"].objects
    i, j = next((i, j) for i, h in enumerate(hand) for j, c in enumerate(library) if objects[h].name != objects[c].name)
    hand[i], library[j] = library[j], hand[i]
    objects[hand[i]].zone, objects[library[j]].zone = ZoneType.HAND, ZoneType.LIBRARY
    own = b.state.zones[f"library_{seat}"].objects
    own[:] = own[1:] + own[:1]
    assert digest(b) != digest(a)

    for s in range(5):
        assert digest(fork_for_seat(a, seat, PORT, bot_rng(s))) == digest(fork_for_seat(b, seat, PORT, bot_rng(s)))


def _live(game, seat: str, zone: str) -> set:
    return {oid for oid in game.state.zones[f"{zone}_{seat}"].objects if game.state.objects[oid].interceptor_ids}


def test_cards_redealt_between_hand_and_library_play_on():
    """From the other seat's view, a world deals a Vessel of the library into the hand and a card of the hand
    holding interceptors into the library. The Vessel deploys from the hand; the library card's handlers
    never run while it is there over the next two turns."""
    game = new_game(21, "SUBS_wolfpack", "SUBS_carrier")
    _random_to(game, 3, random.Random(21))
    seat = A.decision(game).seat
    viewer = next(p for p in game.state.players if p != seat)
    hand_before = set(game.state.zones[f"hand_{seat}"].objects)
    library_before = set(game.state.zones[f"library_{seat}"].objects)

    for s in range(50):
        world = fork_for_seat(game, viewer, PORT, bot_rng(seed_for(3, "depths-moved", s)))
        up = [oid for oid in world.state.zones[f"hand_{seat}"].objects
              if oid in library_before and depths.is_vessel(world.state.objects[oid])]
        down = [oid for oid in _live(world, seat, "library") if oid in hand_before]
        if up and down:
            break
    else:
        pytest.fail("no world dealt a Vessel into the hand and a live card into the library")

    calls = []
    for icp in world.state.interceptors.values():
        if icp.source in down and icp.handler is not None:
            def counted(event, state, real=icp.handler, source=icp.source):
                if state.objects[source].zone == ZoneType.LIBRARY:
                    calls.append((source, event.type.name))
                return real(event, state)
            icp.handler = counted
    world.state.players[seat].tc = world.state.players[seat].sc = 10
    deploy = next(a for a in ENGINE_PORT.legal(world, ENGINE_PORT.decision(world))
                  if a.kind == "deploy" and a.source == up[0] and a.disabled_reason is None)
    assert ENGINE_PORT.apply(world, deploy).ok
    assert world.state.objects[up[0]].zone == ZoneType.BATTLEFIELD
    rng, start = random.Random(5), world.state.turn_number
    while (d := A.decision(world)) is not None and world.state.turn_number < start + 2:
        assert A.apply(world, rng.choice([a for a in A.legal_actions(world, d.seat) if a.disabled_reason is None]))[0]
    assert calls == []


def test_a_live_sessions_game_is_dealt_a_world_that_plays_to_its_end():
    """``tests/ai/depths/test_fork.py``'s live-session method, through ``fork_for_seat``."""
    from src.server.session import GameSession
    from tests.ai.core.test_fork import reachable
    from tests.play.walk import waits_on_person
    from tests.test_depths_turn_server import _running

    async def run():
        async with _running() as (session, person, _bot, loop_task):
            while not waits_on_person(session, person):
                assert not loop_task.done()
                await asyncio.sleep(0.002)
            game = session.game
            pending, before = session._pending_action_future, digest(game)
            world = fork_for_seat(game, person, PORT, bot_rng(9))
            held = reachable(world).values()
            assert not [o for o in held if isinstance(o, (GameSession, asyncio.Future, asyncio.Event))]
            rng = random.Random(9)
            while (d := ENGINE_PORT.decision(world)) is not None and world.state.turn_number <= 80:
                choice = rng.choice([a for a in ENGINE_PORT.legal(world, d) if a.disabled_reason is None])
                assert ENGINE_PORT.apply(world, choice).ok
            assert digest(game) == before
            assert session._pending_action_future is pending and not pending.done()
            return world.is_game_over() or world.state.turn_number > 80

    assert asyncio.run(asyncio.wait_for(run(), timeout=120))


def test_the_redeals_cost_is_recorded(table):
    seat = list(table.state.players)[0]
    worlds = [fork(table) for _ in range(9)]
    times = []
    for i, world in enumerate(worlds):
        start = time.perf_counter()
        PORT.redeal(world, seat, bot_rng(i))
        times.append((time.perf_counter() - start) * 1000)
    print(f"\ndepths redeal at turn {table.state.turn_number}: median {statistics.median(times):.3f} ms, "
          f"max {max(times):.3f} ms over {len(times)}")
    assert statistics.median(times) < 50
