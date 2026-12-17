"""Finance's redeal (PLAN §1.3; ``FinancePort.redeal``): a world keeps nothing the seat cannot see.

- Over 50 redeals neither library's top five nor the state RNG's next three draws match the true game's
  more often than chance.
- Two true games the seat cannot tell apart deal one world (``state_digest`` with the port's facts) from
  one rng: the opponent's hand swapped with its library; and the opponent's staged Dark Pool Order swapped
  for another Dark Pool Order of its list.
- With the opponent's Order staged, every world stages a Dark Pool Order of the opponent's list; the seat's
  own staged Order stays as it is.
- The redeal's cost at turns 4, 8 and 12 is printed (``-s``), in CPU ms here and on the reference machine.
"""
from __future__ import annotations

import copy
import random
import statistics

import pytest

from src.ai.core.fork import fork, fork_for_seat, state_digest
from src.ai.core.seeds import bot_rng, seed_for
from src.ai.finance import registry as R
from src.ai.finance.port import ENGINE_PORT, PORT, is_dark_pool_order
from src.cards.finance import FINANCE_CARDS
from src.engine import finance
from src.engine.types import ZoneType
from tests.time_bounds import Meter

REDEALS = 50


def digest(game) -> str:
    return state_digest(game, PORT.facts(game))


def top5(game, key):
    return game.state.zones[key].objects[:5]


def _rng_draws(game):
    rng = copy.deepcopy(game.state._rng)
    return [rng.random() for _ in range(3)]


def _game(seed: int, deck_a: str = "FINA_dark_arbitrage", deck_b: str = "FINA_quant"):
    match = R.build_match(seed, deck_a, deck_b, R.BOTS["random"](seed, ""), R.BOTS["random"](seed + 1, ""))
    return match.game, match.bots


def play_to(game, bots, turn: int):
    while (d := ENGINE_PORT.decision(game)) is not None and not (game.state.turn_number >= turn and d.kind == "main"):
        assert ENGINE_PORT.apply(game, bots[d.seat].decide(game, d, ENGINE_PORT)).ok
    assert ENGINE_PORT.decision(game) is not None
    return game


@pytest.fixture(scope="module")
def table():
    game, bots = _game(21)
    return play_to(game, bots, 8)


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
        world = fork_for_seat(table, seat, PORT, bot_rng(seed_for(13, "finance-redeal", i)))
        for lib in libraries:
            same_top[lib] += top5(world, lib) == true_top[lib]
        same_draws += _rng_draws(world) == true_draws
    assert max(same_top.values()) <= 2 and same_draws == 0, (same_top, same_draws)


def _swap_hand_and_library(game, seat):
    """The opponent's hand and library hold other cards, and both libraries another order: one view."""
    opponent = next(pid for pid in game.state.players if pid != seat)
    objects = game.state.objects
    hand = game.state.zones[f"hand_{opponent}"].objects
    library = game.state.zones[f"library_{opponent}"].objects
    i, j = next((i, j) for i, h in enumerate(hand) for j, c in enumerate(library) if objects[h].name != objects[c].name)
    hand[i], library[j] = library[j], hand[i]
    objects[hand[i]].zone, objects[library[j]].zone = ZoneType.HAND, ZoneType.LIBRARY
    for zone in (library, game.state.zones[f"library_{seat}"].objects):
        random.Random(1).shuffle(zone)


def test_two_games_with_one_view_deal_one_world_the_hand_swapped_with_the_library(table):
    seat = list(table.state.players)[0]
    a = table
    b = fork(a)
    _swap_hand_and_library(b, seat)
    assert digest(b) != digest(a) and PORT.view(a, seat) == PORT.view(b, seat)
    for s in range(5):
        assert digest(fork_for_seat(a, seat, PORT, bot_rng(s))) == digest(fork_for_seat(b, seat, PORT, bot_rng(s)))


def _stage(game, oid):
    obj = game.state.objects[oid]
    game.state.zones[f"hand_{obj.owner}"].objects.remove(oid)
    obj.zone = ZoneType.EXILE
    finance.set_dark_pool(game.state, oid)


def _orders(game, seat):
    """The Dark Pool Orders ``seat`` owns in its hand and library, by place."""
    return [(key, oid) for key in (f"hand_{seat}", f"library_{seat}")
            for oid in game.state.zones[key].objects if is_dark_pool_order(game.state.objects[oid])]


@pytest.fixture(scope="module")
def staged_table(table):
    """``table`` with the Dark Arbitrage seat's first Dark Pool Order in hand (moved there from its library
    if need be) staged, and two Dark Pool Orders of other names left in its hand and library."""
    game = fork(table)
    stager = list(game.state.players)[0]
    orders = _orders(game, stager)
    names = {game.state.objects[oid].name for _key, oid in orders}
    assert len(names) >= 2, names
    key, oid = orders[0]
    if key != f"hand_{stager}":
        game.state.zones[key].objects.remove(oid)
        game.state.zones[f"hand_{stager}"].objects.append(oid)
        game.state.objects[oid].zone = ZoneType.HAND
    _stage(game, oid)
    return game, stager


def test_two_games_with_one_view_deal_one_world_the_staged_order_swapped(staged_table):
    a, stager = staged_table
    seat = next(pid for pid in a.state.players if pid != stager)
    staged = finance.get_dark_pool(a.state)
    b = fork(a)
    objects = b.state.objects
    key, other = next((k, oid) for k, oid in _orders(b, stager) if objects[oid].name != objects[staged].name)
    zone = b.state.zones[key].objects
    zone[zone.index(other)] = staged
    objects[staged].zone, objects[other].zone = b.state.zones[key].type, ZoneType.EXILE
    finance.set_dark_pool(b.state, other)
    assert PORT.facts(a)["dark_pool"] != PORT.facts(b)["dark_pool"]
    assert PORT.view(a, seat) == PORT.view(b, seat) and digest(a) != digest(b)
    for s in range(5):
        assert digest(fork_for_seat(a, seat, PORT, bot_rng(s))) == digest(fork_for_seat(b, seat, PORT, bot_rng(s)))


def test_every_world_stages_one_of_the_opponents_orders_and_keeps_the_seats_own(staged_table):
    game, stager = staged_table
    seat = next(pid for pid in game.state.players if pid != stager)
    listed = {name for name in PORT.known_lists(game)[stager] if getattr(FINANCE_CARDS[name], "_dark_pool", False)}
    staged_names = set()
    for i in range(REDEALS):
        world = fork_for_seat(game, seat, PORT, bot_rng(seed_for(17, "finance-staged", i)))
        staged = finance.get_dark_pool(world.state)
        obj = world.state.objects[staged]
        assert obj.owner == stager and obj.zone == ZoneType.EXILE and obj.name in listed
        assert all(staged not in z.objects for z in world.state.zones.values())
        staged_names.add(obj.name)
        own = fork_for_seat(game, stager, PORT, bot_rng(seed_for(17, "finance-own", i)))
        assert finance.get_dark_pool(own.state) == finance.get_dark_pool(game.state)
    assert len(staged_names) >= 2, staged_names


def test_the_redeals_cost_is_recorded_at_turns_4_8_12():
    game, bots = _game(8, "FINA_derivatives", "FINA_dark_arbitrage")
    costs = {}
    for turn in (4, 8, 12):
        play_to(game, bots, turn)
        seat = PORT.decision(game).seat
        cpu, ref = [], []
        for i in range(15):
            copy_ = fork(game)
            meter = Meter()
            with meter.part():
                PORT.redeal(copy_, seat, bot_rng(i))
            cpu.append(meter.cpu_ms)
            ref.append(meter.reference_ms)
        costs[turn] = (round(statistics.median(cpu), 3), round(statistics.median(ref), 3))
    print("\nFinance redeal, median of 15, (CPU ms here, ms on the reference machine):", costs)
    assert sorted(costs) == [4, 8, 12]
