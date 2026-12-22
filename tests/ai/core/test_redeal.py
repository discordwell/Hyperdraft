"""fork_for_seat deals the hidden cards again from what the seat may see, so no fork holds the true hidden future."""
from __future__ import annotations

import copy
import random

import pytest

from src.ai.core.fork import fork, fork_for_seat, redeal_pools, state_digest
from src.ai.core.seeds import bot_rng, seed_for
from src.engine.types import ZoneType

FORKS = 50
SEED_RUN = 11


def top5(game, zone_key: str) -> list[str]:
    return game.state.zones[zone_key].objects[:5]


def next_draws(game) -> list[float]:
    """The state RNG's next three draws, without moving the game's own RNG."""
    rng = getattr(game.state, "_rng", None)
    rng = copy.deepcopy(rng) if rng is not None else random.Random(game.state.rng_seed)
    return [rng.random() for _ in range(3)]


@pytest.mark.parametrize("seat_index", [0, 1])
def test_fork_for_seat_does_not_carry_library_order_or_rng(table, port, seat_index):
    seat = table.seats[seat_index]
    libraries = [f"library_{pid}" for pid in table.seats]
    true_top = {lib: top5(table.game, lib) for lib in libraries}
    true_draws = next_draws(table.game)
    plain = fork(table.game)
    assert [top5(plain, lib) for lib in libraries] == [true_top[lib] for lib in libraries]
    assert next_draws(plain) == true_draws  # a plain fork leaks both: the case this test guards

    same_top = {lib: 0 for lib in libraries}
    for i in range(FORKS):
        world = fork_for_seat(table.game, seat, port, bot_rng(seed_for(SEED_RUN, table.name, i)))
        for lib in libraries:
            same_top[lib] += top5(world, lib) == true_top[lib]
        assert next_draws(world) != true_draws

    assert max(same_top.values()) <= 2, same_top


def test_two_games_with_one_view_deal_the_same_world(table, port):
    seat, opponent = table.seats
    a = table.game
    b = fork(a)
    objects = b.state.objects
    hand = b.state.zones[f"hand_{opponent}"].objects
    library = b.state.zones[f"library_{opponent}"].objects
    i, j = next((i, j) for i, h in enumerate(hand) for j, c in enumerate(library) if objects[h].name != objects[c].name)
    hand[i], library[j] = library[j], hand[i]
    objects[hand[i]].zone, objects[library[j]].zone = ZoneType.HAND, ZoneType.LIBRARY
    random.Random(1).shuffle(library)
    random.Random(2).shuffle(b.state.zones[f"library_{seat}"].objects)
    assert state_digest(b) != state_digest(a)  # the true positions differ; the seat cannot tell them apart

    for s in range(5):
        dealt_a = fork_for_seat(a, seat, port, bot_rng(s))
        dealt_b = fork_for_seat(b, seat, port, bot_rng(s))
        assert state_digest(dealt_a) == state_digest(dealt_b)


def test_two_orders_of_same_named_hidden_cards_deal_identical_worlds(table, port):
    seat = table.seats[0]
    a = table.game
    b = fork(a)
    library = b.state.zones[f"library_{seat}"].objects
    names = [b.state.objects[oid].name for oid in library]
    i, j = next((i, j) for i in range(len(library)) for j in range(i + 1, len(library)) if names[i] == names[j])
    library[i], library[j] = library[j], library[i]
    assert library != a.state.zones[f"library_{seat}"].objects and state_digest(b) == state_digest(a)

    for s in range(5):
        dealt_a = fork_for_seat(a, seat, port, bot_rng(s))
        dealt_b = fork_for_seat(b, seat, port, bot_rng(s))
        assert {k: z.objects for k, z in dealt_a.state.zones.items()} == {k: z.objects for k, z in dealt_b.state.zones.items()}


def test_redeal_keeps_zone_sizes_pinned_cards_and_zone_fields(table):
    seat, opponent = table.seats
    world = fork(table.game)
    zones = world.state.zones
    keys = [f"hand_{opponent}", f"library_{opponent}"]
    sizes = [len(zones[k].objects) for k in keys]
    pinned = {keys[0]: (0, zones[keys[0]].objects[0]), keys[1]: (3, zones[keys[1]].objects[3])}
    pooled = sorted(oid for k in keys for oid in zones[k].objects)

    redeal_pools(world, seat, random.Random(5), [keys], pinned=frozenset(oid for _, oid in pinned.values()))

    assert [len(zones[k].objects) for k in keys] == sizes
    assert sorted(oid for k in keys for oid in zones[k].objects) == pooled
    assert all(zones[k].objects[i] == oid for k, (i, oid) in pinned.items())
    assert all(world.state.objects[oid].zone == zones[k].type for k in keys for oid in zones[k].objects)


def test_redeal_refuses_the_seats_own_hand(table):
    seat = table.seats[0]
    with pytest.raises(ValueError, match="visible"):
        redeal_pools(fork(table.game), seat, random.Random(0), [[f"hand_{seat}", f"library_{seat}"]])
