"""Magic's redeal (MTG-9, step 7; PLAN §1.3): a world keeps nothing the seat cannot see.

- Over 50 redeals neither library's top five nor the state RNG's next three draws match the
  true game's more often than chance.
- Two true games the seat cannot tell apart (the opponent's hand and library swapped, the seat's
  own library rotated) deal the same world, ``state_digest`` with the port's facts, from one rng.
- A card a scry showed and kept on top stays on top in every world; a card Duress showed stays in
  the opponent's hand.
- The Temporal Horizons cards of the core's MTG fixture deck (``standard_decks.MONO_RED_AGGRO``)
  hold live interceptors in the library, and a redeal moves cards with no zone-change event
  (CORE-1): one dealt from library to hand is cast from the hand in the world, those dealt into
  the library run no handler, and play goes on.
- The redeal's cost is printed (``-s``).
"""
from __future__ import annotations

import copy
import random
import statistics
import time

import pytest

from src.ai.core.fork import fork, fork_for_seat, state_digest
from src.ai.core.seeds import bot_rng, seed_for
from src.ai.mtg import port as mtg_port
from src.ai.mtg.port import PORT
from src.ai.mtg.registry import deal
from src.engine.types import ZoneType

REDEALS = 50


def digest(game):
    return state_digest(game, PORT.facts(game))


def top5(game, key):
    return game.state.zones[key].objects[:5]  # a library's top is its first id (DRAW takes index 0)


def _first_play(game, d):
    legal = PORT.legal(game, d)
    if d.kind == "attack":
        return legal[-1]
    return next((a for a in legal if a.kind in ("land", "cast")), legal[0])


def _play(game, until, most=5000):
    """Play the first land or cast (else the first action) until ``until(game, decision)``."""
    for _ in range(most):
        d = PORT.decision(game)
        if d is None or until(game, d):
            return d
        assert PORT.apply(game, _first_play(game, d)).ok
    raise AssertionError("never reached")


@pytest.fixture(scope="module")
def table():
    game = deal(17, "azorius_simulacrum_netdeck", "sc32_2026_02_03_4th_izzet_lessons_netdeck")
    PORT.start(game)
    _play(game, lambda g, d: g.state.turn_number >= 6 and d.kind == "main")
    return game


def _rng_draws(game):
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
        world = fork_for_seat(table, seat, PORT, bot_rng(seed_for(13, "mtg-redeal", i)))
        for lib in libraries:
            same_top[lib] += top5(world, lib) == true_top[lib]
        same_draws += _rng_draws(world) == true_draws
    assert max(same_top.values()) <= 2 and same_draws == 0, (same_top, same_draws)


def test_two_games_the_seat_cannot_tell_apart_deal_one_world(table):
    """The cards the seat has seen (``seen``) keep their places; every other hidden card moves."""
    seat, opponent = list(table.state.players)
    a = table
    b = fork(a)
    pinned = {e[0] for e in mtg_port._cursor(b)["seen"].get(seat, []) if mtg_port._still_seen(b.state, e)}
    objects = b.state.objects
    hand = b.state.zones[f"hand_{opponent}"].objects
    library = b.state.zones[f"library_{opponent}"].objects
    i, j = next((i, j) for i, h in enumerate(hand) for j, c in enumerate(library)
                if objects[h].name != objects[c].name and h not in pinned and c not in pinned)
    hand[i], library[j] = library[j], hand[i]
    objects[hand[i]].zone, objects[library[j]].zone = ZoneType.HAND, ZoneType.LIBRARY
    for zone in (library, b.state.zones[f"library_{seat}"].objects):
        free = [k for k, oid in enumerate(zone) if oid not in pinned]
        moved = [zone[k] for k in free]
        random.Random(1).shuffle(moved)
        for k, oid in zip(free, moved):
            zone[k] = oid
    assert digest(b) != digest(a)

    for s in range(5):
        assert digest(fork_for_seat(a, seat, PORT, bot_rng(s))) == digest(fork_for_seat(b, seat, PORT, bot_rng(s)))


def test_a_scried_card_kept_on_top_stays_on_top_in_every_world():
    from src.engine import Event, EventType

    game = deal(29, "mono_red_netdeck", "golgari_midrange_netdeck")
    PORT.start(game)
    d = _play(game, lambda g, d: g.state.turn_number >= 3 and d.kind == "main")
    seat = d.seat
    game.emit(Event(type=EventType.SCRY, payload={"player": seat, "amount": 1}, source=seat))
    choice = game.state.pending_choice
    assert choice is not None and choice.choice_type == "scry"
    mtg_port._cursor(game)["decision"] = None
    mtg_port._decide_choice(game, choice)  # the scry is the seat's open choice, as the window surfaces it
    top = game.state.zones[f"library_{seat}"].objects[0]
    keep = next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == "choose:[]")
    assert PORT.apply(game, keep).ok
    assert game.state.zones[f"library_{seat}"].objects[0] == top

    tops = [fork_for_seat(game, seat, PORT, bot_rng(s)).state.zones[f"library_{seat}"].objects[0] for s in range(20)]
    assert tops == [top] * 20
    mtg_port._cursor(game)["seen"][seat] = []  # unpinned, the top is dealt again
    unpinned = [fork_for_seat(game, seat, PORT, bot_rng(s)).state.zones[f"library_{seat}"].objects[0] for s in range(20)]
    assert unpinned != [top] * 20


def test_a_card_duress_showed_stays_in_the_opponents_hand_in_every_world():
    from tests.ai.mtg.test_port import _fund, census_position
    from src.cards import ALL_CARDS

    game, seat = census_position()
    game = fork(game)
    opponent = next(p for p in game.state.players if p != seat)
    for name in ("Lightning Strike", "Shock"):
        cd = ALL_CARDS[name]
        game.create_object(name=name, owner_id=opponent, zone=ZoneType.HAND, characteristics=cd.characteristics,
                           card_def=cd)
    cd = ALL_CARDS["Duress"]
    duress = game.create_object(name="Duress", owner_id=seat, zone=ZoneType.HAND, characteristics=cd.characteristics,
                                card_def=cd)
    _fund(game, seat)
    PORT.adopt(game, "main")
    cast = next(a for a in PORT.legal(game, PORT.decision(game)) if a.source == duress.id and opponent in a.targets)
    assert PORT.apply(game, cast).ok
    while (d := PORT.decision(game)).kind in ("main", "respond"):  # both pass: Duress resolves
        assert PORT.apply(game, PORT.legal(game, d)[0]).ok
    shown = [mtg_port.option_id(o) for o in game.state.pending_choice.options]
    assert d.seat == seat and [game.state.objects[o].name for o in shown] == ["Shock", "Lightning Strike", "Shock"]
    take = next(a for a in PORT.legal(game, d) if mtg_port.selection(a.id) == [shown[0]])
    assert PORT.apply(game, take).ok
    kept = [oid for oid in shown[1:] if oid in game.state.zones[f"hand_{opponent}"].objects]
    assert len(kept) == 2

    for s in range(20):
        world = fork_for_seat(game, seat, PORT, bot_rng(s))
        assert all(oid in world.state.zones[f"hand_{opponent}"].objects for oid in kept), s


def _live_cards(game, seat, zone):
    """``seat``'s cards in ``zone`` that hold interceptors (registered at deck load)."""
    return [oid for oid in game.state.zones[f"{zone}_{seat}"].objects if game.state.objects[oid].interceptor_ids]


def test_temporal_horizons_cards_redealt_between_hand_and_library_play_on():
    from src.cards import ALL_CARDS
    from src.decks import standard_decks
    from src.decks.deck import load_deck
    from src.engine.game import Game
    from tests.ai.mtg.test_port import _fund

    random.seed(7)
    game = Game()
    p1, p2 = game.add_player("P1"), game.add_player("P2")
    for card in load_deck(ALL_CARDS, standard_decks.MONO_RED_AGGRO):
        game.add_card_to_library(p1.id, card)
    for card in load_deck(ALL_CARDS, standard_decks.DIMIR_CONTROL):
        game.add_card_to_library(p2.id, card)
    game.state.rng_seed = 7
    game.shuffle_library(p1.id)
    game.shuffle_library(p2.id)
    PORT.start(game)
    _play(game, lambda g, d: g.state.turn_number >= 3 and d.kind == "main" and d.seat == p1.id)
    hand_before = set(game.state.zones[f"hand_{p1.id}"].objects)
    library_live = set(_live_cards(game, p1.id, "library"))
    assert library_live

    for s in range(50):  # p2's view: p1's hand and library are dealt again
        world = fork_for_seat(game, p2.id, PORT, bot_rng(seed_for(3, "mtg-suspend", s)))
        hand = world.state.zones[f"hand_{p1.id}"].objects
        moved_up = [oid for oid in hand if oid in library_live]
        moved_down = [oid for oid in _live_cards(world, p1.id, "library") if oid in hand_before]
        if moved_up and moved_down:
            break
    else:
        pytest.fail("no world dealt a live card into the hand and another into the library")

    calls = []
    for icp in world.state.interceptors.values():
        if icp.source in moved_down and icp.handler is not None:
            real = icp.handler

            def counted(event, state, real=real, source=icp.source):
                if state.objects[source].zone == ZoneType.LIBRARY:
                    calls.append((source, event.type.name))
                return real(event, state)
            icp.handler = counted
    card = moved_up[0]
    _fund(world, p1.id)
    legal = PORT.legal(world, PORT.decision(world))
    play = [a for a in legal if a.source == card and a.kind in ("cast", "special")]
    assert play, [a.id for a in legal]
    assert PORT.apply(world, play[0]).ok
    assert world.state.objects[card].zone != ZoneType.HAND
    start = world.state.turn_number
    _play(world, lambda g, d: g.state.turn_number >= start + 2)
    assert calls == []


def test_the_redeals_cost_is_recorded(table):
    seat = list(table.state.players)[0]
    worlds = [fork(table) for _ in range(9)]
    times = []
    for i, world in enumerate(worlds):
        start = time.perf_counter()
        PORT.redeal(world, seat, bot_rng(i))
        times.append((time.perf_counter() - start) * 1000)
    print(f"\nmtg redeal at turn {table.state.turn_number}: median {statistics.median(times):.2f} ms, "
          f"max {max(times):.2f} ms over {len(times)}")
    assert statistics.median(times) < 50
