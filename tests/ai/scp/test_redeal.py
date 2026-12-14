"""SCP's redeal for the Foundation's seat (PLAN §1.3): no world keeps the true library order or RNG, two
true states the Foundation cannot tell apart deal one world, and the Insurgency's seat is SCP-7's."""
from __future__ import annotations

import copy
import random
import statistics
import time

import pytest

from src.ai.core.fork import fork, fork_for_seat, state_digest
from src.ai.core.seeds import bot_rng, seed_for
from src.ai.scp.port import PORT
from src.engine import scp
from src.engine import scp_actions as A
from src.engine.types import ZoneType
from tests.test_scp_actions import new_game

REDEALS = 50


def digest(g) -> str:
    return state_digest(g, PORT.facts(g))


def top5(g, key: str) -> list[str]:
    """The next five cards drawn from a library: its top is the zone's last id."""
    return g.state.zones[key].objects[::-1][:5]


def next_draws(g) -> list[float]:
    """The state RNG's next three draws, without moving the game's own RNG."""
    rng = copy.deepcopy(scp.game_rng(g.state))
    return [rng.random() for _ in range(3)]


@pytest.fixture(scope="module")
def game():
    g, fid, iid = new_game("SCP_dr_light", "SCP_black_lodge_cell", seed=12, rng_seed=12, rng=False)
    A.start(g)
    return g, fid, iid


def test_no_world_keeps_the_true_library_order_or_rng(game):
    g, fid, iid = game
    libraries = [f"library_{fid}", f"library_{iid}"]
    true_top = {lib: top5(g, lib) for lib in libraries}
    true_draws = next_draws(g)
    plain = fork(g)
    assert {lib: top5(plain, lib) for lib in libraries} == true_top and next_draws(plain) == true_draws

    same_top = {lib: 0 for lib in libraries}
    same_draws = 0
    for i in range(REDEALS):
        world = fork_for_seat(g, fid, PORT, bot_rng(seed_for(11, "scp-redeal", i)))
        for lib in libraries:
            same_top[lib] += top5(world, lib) == true_top[lib]
        same_draws += next_draws(world) == true_draws
    # A top five dealt from 35 cards matches by chance far less than once in 50.
    assert max(same_top.values()) <= 2 and same_draws == 0, (same_top, same_draws)


def test_two_true_states_with_one_view_deal_one_world(game):
    g, fid, iid = game
    b = fork(g)
    objects = b.state.objects
    library = b.state.zones[f"library_{fid}"].objects
    library.append(library.pop(0))  # the Foundation's library, rotated by one
    hand = b.state.zones[f"hand_{iid}"].objects
    their_library = b.state.zones[f"library_{iid}"].objects
    i, j = next((i, j) for i, h in enumerate(hand) for j, c in enumerate(their_library)
                if objects[h].name != objects[c].name)
    hand[i], their_library[j] = their_library[j], hand[i]
    objects[hand[i]].zone, objects[their_library[j]].zone = ZoneType.HAND, ZoneType.LIBRARY
    assert digest(b) != digest(g)
    assert PORT.view(b, fid) == PORT.view(g, fid)

    for s in range(5):
        assert digest(fork_for_seat(g, fid, PORT, bot_rng(s))) == digest(fork_for_seat(b, fid, PORT, bot_rng(s)))


def test_the_insurgencys_seat_is_scp_7s(game):
    g, _fid, iid = game
    with pytest.raises(NotImplementedError, match="SCP-7"):
        PORT.redeal(fork(g), iid, random.Random(0))


def test_the_redeal_cost_is_recorded(game):
    g, fid, _iid = game
    forks = [fork(g) for _ in range(9)]
    samples = []
    for k, world in enumerate(forks):
        start = time.perf_counter()
        PORT.redeal(world, fid, random.Random(k))
        samples.append((time.perf_counter() - start) * 1000)
    print(f"\nSCP Foundation redeal: {statistics.median(samples):.3f} ms (median of 9)")
    assert statistics.median(samples) < 15
