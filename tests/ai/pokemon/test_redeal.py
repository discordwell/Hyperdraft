"""Pokémon's redeal (PLAN §1.3): a world keeps nothing the seat cannot see, and moves nothing it can.

- Over 50 redeals neither library's top five, nor either seat's Prize cards, nor the state RNG's next three draws
  match the true game's more often than chance.
- Two true games the seat cannot tell apart (the other seat's hand differs; the seat's own Prizes differ) deal
  one world, ``state_digest`` with the port's facts, from one rng.
- Every card beneath a Pokémon, every attached Energy and Tool, both discard piles and the Stadium stay where they
  were, by id and zone (the PKM-5 finding).
- While the seat's own search is open, the cards it is shown stay in its library in every world.
- The redeal's cost for each seat is printed (``-s``).
"""
from __future__ import annotations

import copy
import random

import pytest

from src.ai.core.calibration import calibration, cpu_ms
from src.ai.core.fork import fork, fork_for_seat
from src.ai.core.seeds import bot_rng, seed_for
from src.ai.pokemon.port import PORT, in_play
from src.cards.pokemon.sv_starter import ARTAZON, CHOICE_BELT
from src.engine.pokemon_stack import cards_beneath
from src.engine.types import ZoneType
from tests.ai.pokemon.puzzle_setup import build
from tests.ai.pokemon.seeded import digest
from tests.ai.pokemon.test_fork import legacy_match, play_to
from tests.time_bounds import at_reference

REDEALS = 50


@pytest.fixture(scope="module")
def table():
    """Turn 8 of a seeded game of the served Hard on both seats, with a Pokémon evolved on each side."""
    match = legacy_match(17)
    play_to(match, 8)
    return match.game


def top5(game, key):
    return game.state.zones[key].objects[:5]  # a library's top is its first id (a draw takes index 0)


def _rng_draws(game):
    rng = copy.deepcopy(game.state._rng)
    return [rng.random() for _ in range(3)]


@pytest.mark.parametrize("seat_index", [0, 1])
def test_no_world_keeps_a_librarys_top_five_the_prizes_or_the_rng(table, seat_index):
    seat = list(table.state.players)[seat_index]
    libraries = [f"library_{pid}" for pid in table.state.players]
    prizes = [f"prize_cards_{pid}" for pid in table.state.players]
    true_top = {lib: top5(table, lib) for lib in libraries}
    true_prizes = {key: list(table.state.zones[key].objects) for key in prizes}
    true_draws = _rng_draws(table)
    plain = fork(table)
    assert {lib: top5(plain, lib) for lib in libraries} == true_top and _rng_draws(plain) == true_draws

    same_top = {lib: 0 for lib in libraries}
    same_prizes = {key: 0 for key in prizes}
    same_draws = 0
    for i in range(REDEALS):
        world = fork_for_seat(table, seat, PORT, bot_rng(seed_for(13, "pokemon-redeal", i)))
        for lib in libraries:
            same_top[lib] += top5(world, lib) == true_top[lib]
        for key in prizes:
            same_prizes[key] += world.state.zones[key].objects == true_prizes[key]
        same_draws += _rng_draws(world) == true_draws
    assert max(same_top.values()) <= 2 and max(same_prizes.values()) <= 2 and same_draws == 0, \
        (same_top, same_prizes, same_draws)


def _swap(game, a_key: str, b_key: str) -> None:
    """Swap the first pair of differently named cards between two zones."""
    objects = game.state.objects
    a, b = game.state.zones[a_key].objects, game.state.zones[b_key].objects
    i, j = next((i, j) for i, x in enumerate(a) for j, y in enumerate(b) if objects[x].name != objects[y].name)
    a[i], b[j] = b[j], a[i]
    objects[a[i]].zone, objects[b[j]].zone = game.state.zones[a_key].type, game.state.zones[b_key].type


def test_two_games_the_seat_cannot_tell_apart_deal_one_world(table):
    seat, other = list(table.state.players)
    for differ in (("hand", other, "library", other), ("prize_cards", seat, "library", seat)):
        b = fork(table)
        _swap(b, f"{differ[0]}_{differ[1]}", f"{differ[2]}_{differ[3]}")
        assert digest(b) != digest(table) and PORT.view(b, seat) == PORT.view(table, seat)
        for s in range(5):
            assert digest(fork_for_seat(table, seat, PORT, bot_rng(s))) == \
                digest(fork_for_seat(b, seat, PORT, bot_rng(s))), differ


def _public_places(game) -> dict:
    """Each card beneath a Pokémon, attached Energy and Tool by its holder; each discard pile and the Stadium zone
    as their ids in order; each such card's zone."""
    state = game.state
    places = {}
    for pid in state.players:
        for pokemon in in_play(game, pid):
            places[pokemon.id] = (pokemon.zone, [c.id for c in cards_beneath(state, pokemon)],
                                  list(pokemon.state.attached_energy), pokemon.state.attached_tool)
        places[f"graveyard_{pid}"] = list(state.zones[f"graveyard_{pid}"].objects)
    places["stadium_zone"] = list(state.zones["stadium_zone"].objects)
    held = {oid for value in places.values() if isinstance(value, tuple)
            for oid in [*value[1], *value[2], *([value[3]] if value[3] else [])]}
    held |= {oid for key in places if isinstance(places[key], list) for oid in places[key]}
    places["zones"] = {oid: state.objects[oid].zone for oid in held}
    places["in_no_zone_list"] = sorted(held - {o for z in state.zones.values() for o in z.objects})
    return places


def test_a_redeal_leaves_every_card_beneath_attached_discarded_and_the_stadium_where_they_were(table):
    """Regression test (PKM-5): a card beneath a Pokémon is at zone BATTLEFIELD in no zone list, as attached Energy
    and a Tool are; a world moves none of them, nor a discard pile or the Stadium."""
    game = fork(table)
    state = game.state
    holder = next(p for pid in state.players for p in in_play(game, pid) if not p.state.attached_tool)
    belt = game.create_object(name=CHOICE_BELT.name, owner_id=holder.owner, zone=ZoneType.BATTLEFIELD,
                              characteristics=CHOICE_BELT.characteristics, card_def=CHOICE_BELT)
    holder.state.attached_tool, belt.state.attached_to = belt.id, holder.id
    game.create_object(name=ARTAZON.name, owner_id=holder.owner, zone=ZoneType.STADIUM_ZONE,
                       characteristics=ARTAZON.characteristics, card_def=ARTAZON)
    before = _public_places(game)
    assert any(value[1] for value in before.values() if isinstance(value, tuple)), "no Pokémon is evolved"
    assert any(value[2] for value in before.values() if isinstance(value, tuple)), "no Energy is attached"
    assert before["stadium_zone"] and any(before[f"graveyard_{pid}"] for pid in state.players)
    for seat in state.players:
        for s in range(10):
            assert _public_places(fork_for_seat(game, seat, PORT, bot_rng(s))) == before


def test_while_the_seat_searches_its_library_the_cards_it_is_shown_stay_in_it():
    built = build({"id": "pkm-8-search", "seat": "p2", "decision": "main", "setup": {
        "seed": 8, "turn": 6, "active": "p2", "players": {
            "p1": {"deck": "fire", "active": "Charmander", "prizes_random": 6},
            "p2": {"deck": "water", "prizes_random": 6, "active": "Lapras", "hand": ["Nest Ball"]}}}})
    game, seat = built.game, built.seat
    [ball] = [a for a in PORT.legal(game, PORT.decision(game)) if a.kind == "play_item"]
    assert PORT.apply(game, ball).ok and PORT.decision(game).kind == "choice"
    shown = [o["id"] for o in game.state.pending_choice.options]
    for s in range(20):
        world = fork_for_seat(game, seat, PORT, bot_rng(s))
        library = world.state.zones[f"library_{seat}"].objects
        assert all(oid in library for oid in shown)
        assert sorted(library) == sorted(game.state.zones[f"library_{seat}"].objects)
        assert [a.id for a in PORT.legal(world, PORT.decision(world))] == \
            [a.id for a in PORT.legal(game, PORT.decision(game))]


def test_the_redeal_cost_for_each_seat_is_recorded(table):
    costs = {}
    for k, seat in enumerate(table.state.players):
        forks = [fork(table) for _ in range(15)]
        pairs = [(cpu_ms(calibration), cpu_ms(lambda g=g: PORT.redeal(g, seat, random.Random(k)))) for g in forks]
        costs[f"seat {k}"] = round(at_reference(pairs), 3)
    print("\nPokémon redeal at turn 8, CPU ms on the reference machine:", costs)
    assert all(ms < 15 for ms in costs.values())
